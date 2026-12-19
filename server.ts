import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

function resolveGeminiApiKey(): string | null {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.API_KEY,
  ];
  for (const val of candidates) {
    if (
      typeof val === 'string' &&
      val.trim() !== '' &&
      val !== 'MY_GEMINI_API_KEY'
    ) {
      return val.trim();
    }
  }
  return null;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(res: Response, error: unknown): void {
  const errObj = (error && typeof error === 'object' ? error : {}) as {
    message?: unknown;
    body?: unknown;
    statusCode?: unknown;
  };
  const message =
    error instanceof Error
      ? error.message
      : typeof errObj.message === 'string'
        ? errObj.message
        : String(error);
  const bodyStr =
    typeof errObj.body === 'string'
      ? errObj.body
      : errObj.body !== undefined
        ? JSON.stringify(errObj.body)
        : '';
  const combined = `${message} ${bodyStr}`;

  console.error(
    'Gemini API route error:',
    message,
    bodyStr ? `| body: ${bodyStr.slice(0, 600)}` : '',
  );

  if (message === 'GEMINI_API_KEY_MISSING') {
    res.status(500).json({
      error:
        'A chave da API Gemini não está configurada no servidor. Configure GEMINI_API_KEY no painel Settings > Secrets (no AI Studio) ou em Environment Variables (no Render).',
    });
    return;
  }

  if (
    combined.includes('PERMISSION_DENIED') ||
    combined.includes('API_KEY_INVALID') ||
    combined.includes('API key not valid') ||
    errObj.statusCode === 403 ||
    message.includes('403')
  ) {
    res.status(403).json({
      error:
        'Não foi possível validar a chave da API Gemini no servidor. Verifique se GEMINI_API_KEY foi copiada corretamente (sem aspas ou restrição de domínio/HTTP referrer) nas variáveis do Render.',
    });
    return;
  }

  if (
    combined.includes('RESOURCE_EXHAUSTED') ||
    errObj.statusCode === 429 ||
    message.includes('429')
  ) {
    res.status(429).json({
      error:
        'Limite temporário de solicitações atingido. Aguarde alguns instantes e tente novamente.',
    });
    return;
  }

  res.status(502).json({
    error:
      'Não foi possível concluir a análise inteligente no momento. Tente novamente em instantes.',
  });
}

function cleanStr(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function validateOfficialGovUrl(rawUrl: string): {
  valid: boolean;
  normalized?: string;
  reason?: string;
} {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        reason: 'A inspeção aceita apenas links seguros HTTPS.',
      };
    }

    const host = parsed.hostname.toLowerCase();
    const isIpLiteral =
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
    if (
      isIpLiteral ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return {
        valid: false,
        reason: 'Endereços locais ou numéricos não são permitidos na inspeção.',
      };
    }

    const allowedGovDomain =
      host === 'gov.br' ||
      host.endsWith('.gov.br') ||
      host === 'planalto.gov.br' ||
      host.endsWith('.planalto.gov.br');

    if (!allowedGovDomain) {
      return {
        valid: false,
        reason:
          'Por segurança, a inspeção de URL verifica apenas portais oficiais brasileiros (*.gov.br). Links fora de gov.br não representam canais oficiais do INSS/MDS.',
      };
    }

    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      reason: 'Informe uma URL válida começando com https:// (ex.: https://www.gov.br/inss).',
    };
  }
}

const VALID_BENEFIT_SLUGS = [
  'bpc-loas-idoso',
  'bpc-loas-pcd',
  'auxilio-incapacidade-temporaria',
  'aposentadoria-incapacidade-permanente',
  'aposentadoria-idade',
  'aposentadoria-rural',
  'aposentadoria-pcd',
  'pensao-por-morte',
  'salario-maternidade',
  'auxilio-acidente',
  'auxilio-inclusao',
  'outros-beneficios',
];

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'loritos-social-inss',
      geminiConfigured: Boolean(resolveGeminiApiKey()),
      environment: process.env.RENDER ? 'render' : process.env.NODE_ENV || 'development',
    });
  });

  app.post('/api/ai/inspect-url', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawUrl = cleanStr(body.url, 400);
      const question = cleanStr(body.question, 500);

      if (!rawUrl) {
        res.status(400).json({
          error: 'Informe uma URL oficial do Gov.br para inspecionar.',
        });
        return;
      }

      const check = validateOfficialGovUrl(rawUrl);
      if (!check.valid || !check.normalized) {
        res.status(400).json({
          error: check.reason || 'URL não permitida para inspeção.',
        });
        return;
      }

      const ai = getGeminiClient();
      const userPrompt = question
        ? `Inspecione o conteúdo oficial da página ${check.normalized} e responda em português brasileiro claro à seguinte dúvida do cidadão: ${question}`
        : `Inspecione o conteúdo oficial da página ${check.normalized} e apresente um resumo claro em português brasileiro simples sobre o serviço, quem pode solicitar, documentos citados e próximos passos oficiais.`;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: userPrompt,
        tools: [{ type: 'url_context' }],
        system_instruction: `Você é o Lorito's Assistente Social realizando a inspeção de uma página oficial do Governo Federal Brasileiro (*.gov.br).
Regras obrigatórias:
1. Baseie sua explicação exclusivamente no conteúdo obtido da URL oficial inspecionada e em orientações públicas verificáveis.
2. Escreva em português brasileiro acessível, organizado em tópicos claros.
3. Nunca peça CPF, senha Gov.br ou dados bancários e nunca garanta concessão de benefício.
4. Caso a página não traga algum detalhe pedido pelo usuário, diga claramente que essa informação precisa ser verificada diretamente no Meu INSS (gov.br/meuinss) ou pelo telefone 135.`,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const retrievalStatus: Array<{ retrievedUrl?: string; urlRetrievalStatus?: string }> = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === 'url_context_result' && Array.isArray(step.result)) {
          for (const item of step.result) {
            if (item && typeof item === 'object') {
              const record = item as { url?: string; status?: string };
              retrievalStatus.push({
                retrievedUrl: record.url,
                urlRetrievalStatus: record.status,
              });
            }
          }
        }
      }

      res.json({
        inspectedUrl: check.normalized,
        summary:
          interaction.output_text ||
          'Não foi possível extrair conteúdo detalhado desta página agora. Tente abrir o link diretamente no portal oficial.',
        retrievalStatus,
      });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  app.post('/api/ai/analyze-eligibility', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const situation = cleanStr(body.situation, 160);
      const ageBracket = cleanStr(body.ageBracket, 80);
      const workStatus = cleanStr(body.workStatus, 120);
      const hasClt = cleanStr(body.hasClt, 80);
      const hasInssContribution = cleanStr(body.hasInssContribution, 80);
      const isAwayFromWork = cleanStr(body.isAwayFromWork, 80);
      const hasDisabilityOrImpairment = cleanStr(
        body.hasDisabilityOrImpairment,
        120,
      );
      const dailyDifficulties = cleanStr(body.dailyDifficulties, 160);
      const householdIncome = cleanStr(body.householdIncome, 120);
      const householdSize = cleanStr(body.householdSize, 40);
      const hasCadUnico = cleanStr(body.hasCadUnico, 80);
      const priorRequest = cleanStr(body.priorRequest, 120);
      const priorDenial = cleanStr(body.priorDenial, 120);
      const extraContext = cleanStr(body.extraContext, 600);

      if (!situation || !ageBracket) {
        res.status(400).json({
          error:
            'Informe ao menos a situação atual e a faixa de idade para realizar a análise inicial.',
        });
        return;
      }

      const ai = getGeminiClient();

      const prompt = `Analise as respostas abaixo de um cidadão brasileiro buscando orientação inicial sobre possíveis benefícios sociais ou previdenciários:
- Situação atual principal: ${situation}
- Faixa de idade: ${ageBracket}
- Trabalha atualmente: ${workStatus || 'Não informado'}
- Já trabalhou com carteira assinada (CLT): ${hasClt || 'Não informado'}
- Já contribuiu para o INSS: ${hasInssContribution || 'Não informado'}
- Está afastado do trabalho: ${isAwayFromWork || 'Não informado'}
- Possui deficiência ou impedimento de longo prazo: ${hasDisabilityOrImpairment || 'Não informado'}
- Dificuldades para realizar atividades cotidianas: ${dailyDifficulties || 'Não informado'}
- Renda familiar aproximada: ${householdIncome || 'Não informado'}
- Pessoas na mesma residência: ${householdSize || 'Não informado'}
- Inscrito no Cadastro Único (CadÚnico): ${hasCadUnico || 'Não informado'}
- Já solicitou algum benefício antes: ${priorRequest || 'Não informado'}
- Já teve algum pedido negado: ${priorDenial || 'Não informado'}
- Observação adicional da pessoa: ${extraContext || 'Nenhuma'}

Slugs permitidos para "slug": ${VALID_BENEFIT_SLUGS.join(', ')}.`;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        system_instruction: `Você é o Lorito's Assistente Social, orientador cidadão da plataforma independente Lorito's Benefício Negado.
Regras obrigatórias:
1. Responda sempre em português brasileiro claro, humano, acolhedor e sem jargão jurídico difícil.
2. NUNCA afirme que a pessoa tem direito garantido ou aprovação certa. Use expressões como "possível benefício a investigar", "merece análise técnica", "indício inicial compatível".
3. Diferencie claramente o que foi confirmado pelas respostas do que ainda precisa ser verificado (como tempo no CNIS, carência, perícia médica do INSS, avaliação social ou renda per capita atualizada no CadÚnico).
4. Não invente leis, artigos específicos incertos ou promessas.
5. Utilize apenas canais oficiais do Brasil: Meu INSS (https://www.gov.br/meuinss), Central 135, Portal INSS (https://www.gov.br/inss), MDS/CadÚnico (https://www.gov.br/mds), Serviços Gov.br (https://www.gov.br/pt-br/servicos), CRAS municipal ou Defensoria Pública da União (DPU).
6. Retorne entre 1 e 4 possíveis benefícios relevantes usando somente os slugs permitidos.`,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              resumoAcolhedor: {
                type: 'string',
                description:
                  'Síntese acolhedora e objetiva da situação informada, diferenciando dados confirmados de pontos a verificar.',
              },
              advertenciaIndependencia: {
                type: 'string',
                description:
                  'Aviso claro de que a análise é informativa, independente e não garante concessão pelo INSS.',
              },
              possiveisBeneficios: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    slug: { type: 'string' },
                    nome: { type: 'string' },
                    nivelCompatibilidade: { type: 'string' },
                    justificativaSimples: { type: 'string' },
                    oQueVerificar: { type: 'string' },
                    proximosPassos: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                  },
                  required: [
                    'slug',
                    'nome',
                    'nivelCompatibilidade',
                    'justificativaSimples',
                    'oQueVerificar',
                    'proximosPassos',
                  ],
                },
              },
              documentosPrioritarios: {
                type: 'array',
                items: { type: 'string' },
              },
              orientacaoPericiaOuCadUnico: {
                type: 'string',
              },
            },
            required: [
              'resumoAcolhedor',
              'advertenciaIndependencia',
              'possiveisBeneficios',
              'documentosPrioritarios',
              'orientacaoPericiaOuCadUnico',
            ],
          },
        },
      });

      const rawText = (interaction.output_text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      const context = cleanStr(body.context, 800);

      const sanitized = rawMessages
        .slice(-24)
        .filter((m): m is { role: string; text: string } => {
          return Boolean(
            m &&
              typeof m === 'object' &&
              typeof (m as { text?: unknown }).text === 'string',
          );
        })
        .map((m) => ({
          role: m.role === 'model' ? 'model' : 'user',
          text: cleanStr(m.text, 3000),
        }))
        .filter((m) => m.text.length > 0);

      if (sanitized.length === 0) {
        res.status(400).json({
          error: 'Envie uma mensagem para conversar com o assistente.',
        });
        return;
      }

      const lastMessage = sanitized[sanitized.length - 1];
      if (lastMessage.role !== 'user') {
        res
          .status(400)
          .json({ error: 'A última mensagem deve ser do usuário.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = `Você é o Lorito's Assistente Social, assistente virtual da plataforma independente Lorito's Benefício Negado.
Diretrizes de atendimento:
1. Converse sempre em português brasileiro acolhedor, simples, paciente e respeitoso.
2. Faça perguntas progressivas (uma ou duas por vez, nunca interrogatório longo) quando faltar informação essencial (idade, contribuição ao INSS, situação de trabalho, deficiência/doença, CadÚnico ou negativa anterior).
3. Diferencie sempre: "O que você já confirmou" vs. "O que ainda precisa ser verificado".
4. Explique requisitos de forma didática, ajude a organizar documentos (RG/CIN, CPF, comprovante de residência, CTPS, CNIS, laudos/relatórios médicos com CID quando aplicável, CadÚnico) e oriente sobre perícia médica e avaliação social.
5. Oriente sobre os canais oficiais: Meu INSS (gov.br/meuinss) e telefone 135, além do CRAS municipal para CadÚnico.
6. Explique notificações, cartas de exigência administrativa e motivos comuns de indeferimento.
7. Indique quando é recomendável buscar atendimento gratuito na Defensoria Pública da União (DPU), assistência social do CRAS ou consulta com advogado previdenciário.
8. NUNCA peça CPF, senha Gov.br, dados bancários ou promova promessas de aprovação. NUNCA invente leis ou prazos falsos.
${context ? `\nContexto atual do cidadão na plataforma: ${context}` : ''}`;

      const inputTurns = sanitized.map((m) =>
        m.role === 'model'
          ? {
              type: 'model_output' as const,
              content: [{ type: 'text' as const, text: m.text }],
            }
          : {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: m.text }],
            },
      );

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: inputTurns,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      res.json({
        reply:
          interaction.output_text ??
          'Desculpe, não consegui gerar uma resposta agora. Tente reformular sua pergunta.',
      });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  app.post('/api/ai/analyze-denial', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const benefitType = cleanStr(body.benefitType, 160);
      const denialDate = cleanStr(body.denialDate, 60);
      const denialReason = cleanStr(body.denialReason, 1200);
      const receivedRequirement = cleanStr(body.receivedRequirement, 80);
      const hasDenialLetter = Boolean(body.hasDenialLetter);
      const additionalContext = cleanStr(body.additionalContext, 800);

      if (!benefitType || !denialReason) {
        res.status(400).json({
          error:
            'Informe o benefício solicitado e o motivo informado na decisão para analisarmos o indeferimento.',
        });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Um cidadão recebeu uma negativa de benefício e precisa entender a decisão em linguagem simples:
- Benefício solicitado: ${benefitType}
- Data aproximada da negativa: ${denialDate || 'Não informada'}
- Motivo informado na decisão: ${denialReason}
- Recebeu carta de exigência antes: ${receivedRequirement || 'Não informado'}
- Possui a carta de indeferimento em mãos: ${hasDenialLetter ? 'Sim' : 'Não'}
- Detalhes adicionais: ${additionalContext || 'Nenhum'}`;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        system_instruction: `Você é o Lorito's Assistente Social analisando um pedido negado ("Meu benefício foi negado") na plataforma independente Lorito's Benefício Negado.
Regras:
1. Explique o motivo do indeferimento em português simples e acolhedor.
2. Indique quais documentos, vínculos no CNIS, laudos médicos ou atualizações do CadÚnico costumam faltar nesse tipo de negativa.
3. Apresente os caminhos oficiais possíveis sem prometer reversão:
   - Conferir a carta de decisão completa no Meu INSS (gov.br/meuinss) ou pelo 135;
   - Avaliar se cabe Recurso Administrativo junto ao CRPS (via Meu INSS) ou novo requerimento com documentação reforçada (explicando de forma geral a diferença entre recorrer de decisão antiga vs. protocolar novo pedido com novos laudos);
   - Procurar orientação gratuita na Defensoria Pública da União (DPU), no CRAS (se for BPC/LOAS) ou advogado previdenciário especializado caso haja dúvida jurídica complexa.
4. Nunca elabore dados falsos nem garanta reversão.`,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              explicacaoMotivo: { type: 'string' },
              oQuePodeEstarFaltando: {
                type: 'array',
                items: { type: 'string' },
              },
              caminhosOficiais: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    titulo: { type: 'string' },
                    descricao: { type: 'string' },
                  },
                  required: ['titulo', 'descricao'],
                },
              },
              documentosParaSeparar: {
                type: 'array',
                items: { type: 'string' },
              },
              avisoTransparencia: { type: 'string' },
            },
            required: [
              'explicacaoMotivo',
              'oQuePodeEstarFaltando',
              'caminhosOficiais',
              'documentosParaSeparar',
              'avisoTransparencia',
            ],
          },
        },
      });

      const rawText = (interaction.output_text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  const resolveSiteOrigin = (req: Request): string => {
    const envUrl = cleanStr(process.env.APP_URL, 300).replace(/\/+$/, '');
    const rawHost = cleanStr(
      req.get('x-forwarded-host') || req.get('host'),
      200,
    );
    const protoHeader = cleanStr(req.get('x-forwarded-proto'), 20).toLowerCase();
    const proto = protoHeader === 'https' || process.env.RENDER ? 'https' : req.protocol;
    if (rawHost && /^[a-z0-9.-]+(:\d+)?$/i.test(rawHost)) {
      return `${proto}://${rawHost}`;
    }
    if (envUrl.startsWith('https://') || envUrl.startsWith('http://')) {
      return envUrl;
    }
    return 'https://lorito-s-social-inss.onrender.com';
  };

  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveSiteOrigin(req);
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = resolveSiteOrigin(req);
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${origin}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
    );
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lorito's Benefício Negado server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
