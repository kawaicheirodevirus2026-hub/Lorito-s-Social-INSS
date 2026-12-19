import React, { useEffect, useState } from 'react';
import {
  Building2,
  CreditCard,
  ExternalLink,
  HardHat,
  Maximize2,
  Phone,
  ShieldAlert,
  X,
} from 'lucide-react';

interface PartnerFlyer {
  id: string;
  imageUrl: string;
  partner: string;
  title: string;
  description: string;
  contactLabel: string;
  whatsappDigits: string;
}

const COLD_CONSIG_FLYERS: PartnerFlyer[] = [
  {
    id: 'cold-clt',
    imageUrl: '/assets/aistudio/4951948519375834495_22572ddc.jpg',
    partner: 'Cold Consig',
    title: 'Consignado CLT (Carteira Assinada)',
    description:
      'Empréstimo consignado com desconto em folha para trabalhadores de empresa conveniada com mínimo de 6 meses de admissão. Atendimento: Rua J17 Qd 19 lote 12, Papilon Park - Aparecida de Goiânia.',
    contactLabel: '(62) 9437-6770 · @coldconsig',
    whatsappDigits: '5562994376770',
  },
  {
    id: 'cold-cartao-beneficio',
    imageUrl: '/assets/aistudio/4951948519375834494_4ea2d3e2.jpg',
    partner: 'Cold Consig',
    title: 'Empréstimo do Cartão Benefício',
    description:
      'Soluções de 100% do Cartão Benefício para aposentados e pensionistas do INSS, servidores públicos, CLT e demais convênios.',
    contactLabel: '(62) 99437-6770 · @coldconsig',
    whatsappDigits: '5562994376770',
  },
  {
    id: 'cold-bancos',
    imageUrl: '/assets/aistudio/4951948519375834493_36ce9a89.jpg',
    partner: 'Cold Consig',
    title: 'Rede de Bancos Parceiros',
    description:
      'Atendimento para servidores efetivos, temporários, comissionados e diversas prefeituras com bancos como Banrisul, BMG, Santander, BB, Daycoval, C6 Bank, Mercantil, Olli, PAN, Itaú, Safra, Caixa, Valor e Bradesco.',
    contactLabel: '(62) 99437-6770 · @coldconsig',
    whatsappDigits: '5562994376770',
  },
  {
    id: 'code-inss-portabilidade',
    imageUrl: '/assets/aistudio/4951948519375834492_d141f9e5.jpg',
    partner: 'Code Consig / Cold Consig',
    title: 'Consignado INSS, Portabilidade e Refinanciamento',
    description:
      'Portabilidade, refinanciamento e quitação para aposentados e pensionistas do INSS, além de opções para CLT e servidor público.',
    contactLabel: '(62) 9 9437-6770 · @ColdConsig',
    whatsappDigits: '5562994376770',
  },
];

const PRIME_CREDITOS_FLYERS: PartnerFlyer[] = [
  {
    id: 'prime-loas-bpc',
    imageUrl: '/assets/aistudio/4951948519375834497._efdce190.jpg',
    partner: 'Prime Créditos · Agente HCRED',
    title: 'Empréstimo Consignado LOAS/BPC',
    description:
      'Atendimento personalizado para beneficiários LOAS/BPC com processo simples, parcelas que cabem no orçamento e liberação rápida após aprovação.',
    contactLabel: '(62) 99579-5564',
    whatsappDigits: '5562995795564',
  },
  {
    id: 'prime-cartao-credito',
    imageUrl: '/assets/aistudio/4951948519375834497_acde5acf.jpg',
    partner: 'Prime Crédito · Agente Autorizado HCRED',
    title: 'Empréstimo no Cartão de Crédito',
    description:
      'Simulações em 12x no cartão de crédito para valores de R$ 1 mil até R$ 50 mil com atendimento direto pelo WhatsApp.',
    contactLabel: '(62) 9 9579-5564',
    whatsappDigits: '5562995795564',
  },
];

const AUXILIO_ACIDENTE_FLYER: PartnerFlyer = {
  id: 'auxilio-acidente-especializado',
  imageUrl: '/assets/aistudio/image_d521716b.png',
  partner: 'Atendimento Especializado · Auxílio-Acidente',
  title: 'Auxílio-Acidente — Análise de Caso e Orientação',
  description:
    'Orientação especializada para quem sofreu acidente de trabalho (recente ou antigo) ou ficou com sequelas e redução da capacidade laboral, mesmo continuando a trabalhar.',
  contactLabel: '(62) 98123-5702',
  whatsappDigits: '5562981235702',
};

export const PartnersBoard: React.FC = () => {
  const [selectedFlyer, setSelectedFlyer] = useState<PartnerFlyer | null>(null);

  useEffect(() => {
    if (!selectedFlyer) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedFlyer(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedFlyer]);

  const renderFlyerCard = (flyer: PartnerFlyer) => (
    <article
      key={flyer.id}
      className="themed-surface-alt tron-ring-hover flex flex-col overflow-hidden rounded-2xl border transition-shadow hover:shadow-md"
    >
      <button
        type="button"
        onClick={() => setSelectedFlyer(flyer)}
        className="group relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-link)]"
        aria-label={`Ampliar material: ${flyer.title}`}
      >
        <img
          src={flyer.imageUrl}
          alt={`${flyer.partner} — ${flyer.title}`}
          loading="lazy"
          className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
          <span>Ampliar</span>
        </span>
      </button>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-xs font-bold text-[var(--accent-link)]">
            {flyer.partner}
          </p>
          <h3 className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
            {flyer.title}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {flyer.description}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <Phone className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>{flyer.contactLabel}</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedFlyer(flyer)}
            className="text-xs font-bold text-[var(--accent-link)] hover:underline"
          >
            Ver card completo
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <section
      aria-labelledby="quadro-separado-titulo"
      className="border-t-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] py-14"
    >
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Quadro 1: Cold Consig / Code Consig */}
        <div className="themed-card rounded-2xl border-2 border-[var(--border-strong)] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-link)]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>Cold Consig / Code Consig</span>
              </p>
              <h2
                id="quadro-separado-titulo"
                className="mt-1.5 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl"
              >
                Soluções Financeiras e Crédito Consignado
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Materiais informativos da Cold Consig / Code Consig para CLT, INSS, Cartão Benefício e bancos parceiros. Clique em qualquer card para ampliar.
              </p>
            </div>

            <div className="themed-surface-alt flex max-w-md items-start gap-2 rounded-xl border px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                aria-hidden="true"
              />
              <span>
                Área comercial separada das consultorias gratuitas de orientação do Lorito&apos;s Benefício Negado. Nunca compartilhe sua senha do Gov.br com terceiros; caso alguma simulação ou consulta exija CPF ou autorização, faça a autorização você mesmo diretamente pelo aplicativo oficial Meu INSS ou no banco autorizado.
              </span>
            </div>
          </div>

          <div className="themed-surface-alt mt-6 rounded-xl border p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-link)]">
              Como liberar a simulação de forma segura (3 passos)
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  1. Acesse o Meu INSS
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Entre você mesmo no aplicativo oficial Meu INSS ou em gov.br/meuinss com sua conta Gov.br (sem repassar sua senha).
                </p>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  2. Desbloqueie a margem
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Busque por &ldquo;Desbloquear Benefício para Empréstimo&rdquo; e conclua a confirmação solicitada pelo próprio aplicativo.
                </p>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  3. Faça sua simulação
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Com o benefício liberado, informe apenas os dados necessários ao banco autorizado ou atendimento para consultar as condições.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COLD_CONSIG_FLYERS.map(renderFlyerCard)}
          </div>
        </div>

        {/* Quadro 2 (Separado): Prime Créditos · Agente HCRED */}
        <div className="themed-card rounded-2xl border-2 border-[var(--border-strong)] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>Quadro Independente · Prime Créditos</span>
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                Prime Créditos — LOAS/BPC e Cartão de Crédito
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Exclusivo para as soluções da Prime Créditos (Agente Autorizado HCRED). Atendimento direto pelo contato (62) 9 9579-5564.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:max-w-4xl">
            {PRIME_CREDITOS_FLYERS.map(renderFlyerCard)}
          </div>
        </div>

        {/* Quadro 3 (Separado): Atendimento Especializado · Auxílio-Acidente */}
        <div className="themed-card rounded-2xl border-2 border-[var(--border-strong)] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-link)]">
                <HardHat className="h-4 w-4" aria-hidden="true" />
                <span>Auxílio-Acidente INSS</span>
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                Orientação Especializada em Auxílio-Acidente
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Quadro dedicado para análise de casos de acidentes de trabalho (recentes ou antigos) e sequelas com redução da capacidade laboral. Clique na imagem para ampliar ou falar pelo WhatsApp.
              </p>
            </div>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <button
                type="button"
                onClick={() => setSelectedFlyer(AUXILIO_ACIDENTE_FLYER)}
                className="group relative block w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-link)]"
                aria-label={`Ampliar material: ${AUXILIO_ACIDENTE_FLYER.title}`}
              >
                <img
                  src={AUXILIO_ACIDENTE_FLYER.imageUrl}
                  alt={`${AUXILIO_ACIDENTE_FLYER.partner} — ${AUXILIO_ACIDENTE_FLYER.title}`}
                  loading="lazy"
                  className="h-auto w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>Ampliar</span>
                </span>
              </button>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                {AUXILIO_ACIDENTE_FLYER.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {AUXILIO_ACIDENTE_FLYER.description}
              </p>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>• Acidentes de trabalho recentes ou antigos com sequelas</li>
                <li>• Avaliação de limitações mesmo mantendo vínculo ativo de trabalho</li>
                <li>• Orientação especializada, análise de caso e acompanhamento</li>
              </ul>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${AUXILIO_ACIDENTE_FLYER.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-secondary)] px-5 py-2.5 text-sm font-bold text-[var(--accent-secondary-text)] transition-colors hover:bg-[var(--accent-secondary-hover)]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Falar no WhatsApp: {AUXILIO_ACIDENTE_FLYER.contactLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedFlyer(AUXILIO_ACIDENTE_FLYER)}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
                >
                  Ampliar imagem
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedFlyer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedFlyer.title}
          onClick={() => setSelectedFlyer(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="themed-card relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-3.5">
              <div>
                <p className="text-xs font-bold text-[var(--accent-link)]">
                  {selectedFlyer.partner}
                </p>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {selectedFlyer.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fechar visualização"
                onClick={() => setSelectedFlyer(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[var(--bg-surface-alt)] p-4 text-center">
              <img
                src={selectedFlyer.imageUrl}
                alt={`${selectedFlyer.partner} — ${selectedFlyer.title}`}
                className="mx-auto max-h-[68vh] w-auto rounded-lg object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-5 py-3.5 text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                {selectedFlyer.contactLabel}
              </span>
              <a
                href={`https://wa.me/${selectedFlyer.whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-secondary)] px-4 py-2 font-bold text-[var(--accent-secondary-text)] hover:bg-[var(--accent-secondary-hover)]"
              >
                <span>Falar pelo WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
