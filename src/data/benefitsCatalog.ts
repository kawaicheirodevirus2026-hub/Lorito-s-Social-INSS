import type { BenefitGuide, CmsFaqItem, CmsNoticeItem } from '../types';

export const OFFICIAL_PORTALS = [
  {
    name: 'Portal Oficial do INSS',
    description: 'Regras atualizadas de benefícios previdenciários, calendários de pagamento e notícias oficiais.',
    url: 'https://www.gov.br/inss',
  },
  {
    name: 'Meu INSS (Gov.br)',
    description: 'Canal digital oficial para solicitar benefícios, acompanhar pedidos, baixar CNIS e cumprir exigências.',
    url: 'https://www.gov.br/meuinss',
  },
  {
    name: 'Ministério do Desenvolvimento e Assistência Social (MDS)',
    description: 'Informações oficiais sobre Cadastro Único (CadÚnico), BPC/LOAS e assistência social.',
    url: 'https://www.gov.br/mds',
  },
  {
    name: 'Carta de Serviços Gov.br',
    description: 'Serviços públicos federais, etapas oficiais de atendimento e orientações ao cidadão.',
    url: 'https://www.gov.br/pt-br/servicos',
  },
];

export const BENEFITS_CATALOG: BenefitGuide[] = [
  {
    slug: 'bpc-loas-idoso',
    title: 'BPC/LOAS para Pessoas Idosas',
    shortTitle: 'BPC/LOAS Idoso',
    category: 'bpc',
    categoryLabel: 'BPC/LOAS',
    summary: 'Garantia de 1 salário mínimo mensal para pessoa com 65 anos ou mais em situação de baixa renda, sem exigência de contribuição anterior ao INSS.',
    whatIsIt:
      'O Benefício de Prestação Continuada (BPC), previsto na Lei Orgânica da Assistência Social (LOAS), é um benefício assistencial no valor de 1 salário mínimo por mês. Ele não exige contribuições anteriores ao INSS, não paga 13º salário e não gera pensão por morte.',
    whoCanApply: [
      'Brasileiros natos, naturalizados ou portugueses residentes no Brasil com 65 anos ou mais.',
      'Pessoas que não possuam meios de prover a própria manutenção nem de tê-la provida por sua família.',
      'Famílias inscritas e com dados atualizados no Cadastro Único (CadÚnico).',
    ],
    legalRequirements: [
      'Idade mínima de 65 anos completos na data do requerimento.',
      'Renda familiar mensal per capita dentro do critério legal vigente (em regra até 1/4 do salário mínimo, observadas exceções e descontos previstos em lei, como outro BPC ou aposentadoria mínima de idoso/PcD na mesma família).',
      'Inscrição obrigatória e atualizada no Cadastro Único (CadÚnico) antes ou durante o pedido.',
      'Não receber outro benefício da Seguridade Social (como aposentadoria ou seguro-desemprego), salvo exceções legais específicas.',
    ],
    howToApply: [
      'Procure o CRAS mais próximo para fazer ou atualizar o Cadastro Único de toda a família que mora na mesma casa.',
      'Acesse o Meu INSS (gov.br/meuinss) ou ligue para a Central 135 e selecione "Benefício Assistencial ao Idoso".',
      'Confira os dados familiares e anexe os documentos solicitados caso haja pendência cadastral.',
    ],
    howToTrack: [
      'Entre no Meu INSS na aba "Consultar Pedidos" para acompanhar o andamento e possíveis cartas de exigência.',
      'Você também pode consultar pelo telefone 135 de segunda a sábado.',
    ],
    whenDenied: [
      'Verifique na carta de decisão se a negativa ocorreu por Cadastro Único desatualizado ou por cálculo da renda familiar.',
      'Atualize o CadÚnico no CRAS caso a composição da casa ou renda tenha mudado.',
      'É possível apresentar recurso administrativo no Meu INSS (CRPS), protocolar novo pedido com dados corrigidos ou buscar orientação gratuita na Defensoria Pública da União (DPU).',
    ],
    officialLinks: [
      { label: 'Solicitar no Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Regras BPC no MDS', url: 'https://www.gov.br/mds' },
      { label: 'Serviços Gov.br', url: 'https://www.gov.br/pt-br/servicos' },
    ],
    checklist: [
      { id: 'rg-cin', label: 'RG ou CIN (Carteira de Identidade Nacional) do idoso', required: true, hint: 'Documento oficial com foto legível.' },
      { id: 'cpf-familia', label: 'CPF do requerente e de todas as pessoas da mesma residência', required: true, hint: 'Necessário para compor o grupo familiar no CadÚnico e no INSS.' },
      { id: 'cadunico', label: 'Comprovante de inscrição atualizada no Cadastro Único (CadÚnico)', required: true, hint: 'Realizado ou atualizado gratuitamente no CRAS do seu município.' },
      { id: 'residencia', label: 'Comprovante de residência recente', required: true, hint: 'Conta de água, luz ou declaração de residência.' },
      { id: 'renda-comprovantes', label: 'Comprovantes de renda e despesas médicas/especiais da família (se houver)', required: false, hint: 'Ajuda a demonstrar a realidade financeira quando aplicável.' },
    ],
  },
  {
    slug: 'bpc-loas-pcd',
    title: 'BPC/LOAS para Pessoa com Deficiência',
    shortTitle: 'BPC/LOAS PcD',
    category: 'bpc',
    categoryLabel: 'BPC/LOAS',
    summary: 'Benefício assistencial de 1 salário mínimo mensal para pessoas de qualquer idade com impedimento de longo prazo e baixa renda familiar.',
    whatIsIt:
      'O BPC para Pessoa com Deficiência garante 1 salário mínimo mensal a cidadãos de qualquer idade (inclusive crianças e adolescentes) que apresentem impedimentos de longo prazo de natureza física, mental, intelectual ou sensorial, os quais em interação com barreiras possam obstruir sua participação plena e efetiva na sociedade.',
    whoCanApply: [
      'Pessoas de qualquer idade com deficiência ou impedimento de longo prazo (efeitos por pelo menos 2 anos).',
      'Famílias em situação de vulnerabilidade socioeconômica cadastradas no CadÚnico.',
    ],
    legalRequirements: [
      'Comprovação de impedimento de longo prazo (mínimo de 2 anos) mediante perícia médica e avaliação social do INSS.',
      'Inscrição ativa e atualizada no Cadastro Único (CadÚnico).',
      'Renda mensal por pessoa da família conforme critérios legais vigentes, considerando eventuais deduções por gastos contínuos com saúde não fornecidos pelo SUS.',
    ],
    howToApply: [
      'Faça ou atualize o Cadastro Único no CRAS levando documentos de todos os moradores da casa.',
      'Reúna laudos médicos, exames e relatórios de acompanhamento multidisciplinar recentes.',
      'Solicite "Benefício Assistencial à Pessoa com Deficiência" pelo Meu INSS (gov.br/meuinss) ou telefone 135.',
      'Compareça na data agendada à perícia médica e à avaliação social do INSS.',
    ],
    howToTrack: [
      'Acompanhe datas de perícia, avaliação social e resultado em "Consultar Pedidos" no Meu INSS.',
      'Fique atento a exigências para envio de laudos complementares.',
    ],
    whenDenied: [
      'Identifique se a negativa foi na perícia médica, na avaliação social ou no critério de renda.',
      'Se faltou detalhamento sobre limitações no dia a dia, peça ao médico assistente um relatório mais completo explicando barreiras e impacto funcional.',
      'Avalie recurso ao CRPS pelo Meu INSS ou procure a Defensoria Pública da União (DPU) para orientação gratuita.',
    ],
    periciaGuidance:
      'Leve relatórios médicos datados e assinados com carimbo/CRM, preferencialmente descrevendo não só o diagnóstico (CID), mas principalmente quais atividades cotidianas a pessoa não consegue realizar sozinha e há quanto tempo dura a condição.',
    officialLinks: [
      { label: 'Meu INSS — Solicitar BPC PcD', url: 'https://www.gov.br/meuinss' },
      { label: 'MDS — Informações sobre o BPC', url: 'https://www.gov.br/mds' },
      { label: 'Portal INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'rg-cin', label: 'RG ou CIN e CPF do requerente (e do responsável legal, se menor/curatelado)', required: true, hint: 'Documentos originais com foto.' },
      { id: 'cadunico', label: 'Cadastro Único atualizado no CRAS', required: true, hint: 'Indispensável para análise do BPC.' },
      { id: 'laudos', label: 'Laudos e relatórios médicos detalhados (com CID e descrição funcional)', required: true, hint: 'Relate há quanto tempo existe o impedimento e limitações práticas.' },
      { id: 'exames-receitas', label: 'Exames, receitas médicas e comprovantes de terapias ou tratamentos', required: true, hint: 'Organize do mais recente para o mais antigo.' },
      { id: 'gastos-saude', label: 'Notas fiscais de medicamentos, fraldas ou tratamentos não fornecidos pelo SUS', required: false, hint: 'Podem ser avaliados para dedução conforme normas vigentes.' },
      { id: 'representacao', label: 'Termo de guarda, tutela ou curatela (quando houver representante legal)', required: false, hint: 'Obrigatório quando o pedido é feito por representante legal.' },
    ],
  },
  {
    slug: 'auxilio-incapacidade-temporaria',
    title: 'Auxílio por Incapacidade Temporária',
    shortTitle: 'Auxílio-Doença',
    category: 'incapacidade',
    categoryLabel: 'Incapacidade',
    summary: 'Benefício pago ao segurado do INSS que fica temporariamente incapaz para o trabalho ou atividade habitual por doença ou acidente.',
    whatIsIt:
      'Antigamente conhecido como auxílio-doença, o Benefício por Incapacidade Temporária substitui a renda do segurado que contribui para o INSS e precisa se afastar temporariamente de suas atividades por motivo de saúde ou acidente.',
    whoCanApply: [
      'Empregados com carteira assinada (após os primeiros 15 dias de afastamento pagos pela empresa).',
      'Contribuintes individuais, MEIs, facultativos, trabalhadores avulsos e segurados especiais que mantenham qualidade de segurado.',
    ],
    legalRequirements: [
      'Ter qualidade de segurado (estar contribuindo ou dentro do período de graça).',
      'Cumprir a carência mínima exigida (em regra 12 contribuições mensais, dispensada em casos de acidente de qualquer natureza ou doenças graves previstas em portaria).',
      'Comprovar incapacidade temporária para o trabalho por meio de perícia médica ou análise documental (Atestmed) no INSS.',
    ],
    howToApply: [
      'Solicite ao seu médico um atestado/laudo legível com nome completo, data de início do repouso, tempo estimado de afastamento, assinatura, carimbo/CRM e CID (com autorização do paciente).',
      'Acesse o Meu INSS (gov.br/meuinss) ou ligue 135 e escolha "Benefício por Incapacidade Temporária".',
      'Envie a documentação pelo sistema (Atestmed, quando elegível) ou agende a perícia médica presencial.',
    ],
    howToTrack: [
      'Acompanhe em "Consultar Pedidos" no Meu INSS para saber se o pedido foi analisado via Atestmed ou se há perícia presencial marcada.',
    ],
    whenDenied: [
      'Confira se o motivo foi falta de qualidade de segurado, carência ou conclusão da perícia médica pela capacidade laborativa.',
      'Se a negativa foi clínica, reúna novos exames e relatório médico detalhando por que você não consegue exercer a sua função específica.',
      'Você pode pedir prorrogação, apresentar recurso administrativo ou solicitar novo pedido caso o quadro tenha agravado.',
    ],
    periciaGuidance:
      'Para a perícia presencial ou envio pelo Atestmed, evite atestados rasurados ou sem data. Peça ao médico que informe claramente sua profissão/atividade habitual e por que os sintomas impedem esse trabalho neste momento.',
    officialLinks: [
      { label: 'Pedir no Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Portal Oficial do INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'doc-id', label: 'Documento de identificação oficial com foto (RG ou CIN) e CPF', required: true, hint: 'Levar original no dia da perícia.' },
      { id: 'atestado-completo', label: 'Atestado ou relatório médico atualizado e legível', required: true, hint: 'Com nome, data, prazo de afastamento sugerido, assinatura, CRM e CID.' },
      { id: 'exames', label: 'Exames laboratoriais, de imagem e receitas recentes', required: true, hint: 'Mostram a evolução do tratamento.' },
      { id: 'ctps-cnis', label: 'Carteira de Trabalho e Extrato CNIS', required: true, hint: 'Comprovam contribuições e último dia trabalhado (para empregados CLT).' },
      { id: 'cat', label: 'CAT (Comunicação de Acidente de Trabalho), se foi acidente laboral', required: false, hint: 'Essencial para caracterização acidentária.' },
    ],
  },
  {
    slug: 'aposentadoria-incapacidade-permanente',
    title: 'Aposentadoria por Incapacidade Permanente',
    shortTitle: 'Incapacidade Permanente',
    category: 'incapacidade',
    categoryLabel: 'Incapacidade',
    summary: 'Benefício para segurado do INSS considerado definitivamente incapaz para o trabalho e sem possibilidade de reabilitação profissional.',
    whatIsIt:
      'Antigamente chamada de aposentadoria por invalidez, é concedida quando a perícia médica do INSS constata que o segurado não tem condições de retornar ao trabalho nem de ser reabilitado para outra função.',
    whoCanApply: [
      'Segurados do INSS com incapacidade total e permanente constatada em perícia médica.',
      'Muitas vezes ocorre após conversão de um auxílio por incapacidade temporária.',
    ],
    legalRequirements: [
      'Qualidade de segurado no início da incapacidade.',
      'Carência mínima de 12 contribuições (salvo acidente ou doenças graves isentas de carência em lista oficial).',
      'Comprovação médica de incapacidade total e permanente para qualquer atividade laboral.',
    ],
    howToApply: [
      'Em geral o pedido inicia como Benefício por Incapacidade Temporária no Meu INSS, cabendo ao perito médico federal indicar a conversão quando constatar permanência.',
      'Reúna histórico médico de longo prazo comprovando tentativas de tratamento e impossibilidade de reabilitação.',
    ],
    howToTrack: [
      'Consulte a decisão pericial e a carta de concessão no Meu INSS (gov.br/meuinss) ou pelo 135.',
    ],
    whenDenied: [
      'Verifique se o INSS concedeu apenas o benefício temporário, indicou reabilitação profissional ou negou a incapacidade.',
      'Caso discorde com base em novos laudos especializados, é possível recorrer ao CRPS ou buscar avaliação jurídica na DPU/advogado previdenciário.',
    ],
    periciaGuidance:
      'Leve relatórios de médicos especialistas que acompanham seu caso há mais tempo, descrevendo que o quadro é irreversível ou refratário aos tratamentos realizados.',
    officialLinks: [
      { label: 'Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Portal Oficial do INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF', required: true, hint: 'Identificação oficial atualizada.' },
      { id: 'historico-laudos', label: 'Relatórios médicos detalhando evolução e irreversibilidade', required: true, hint: 'Preferencialmente de especialistas.' },
      { id: 'exames-prontuario', label: 'Exames antigos e recentes, altas hospitalares e prontuários', required: true, hint: 'Demonstram tentativa contínua de tratamento.' },
      { id: 'cnis', label: 'Extrato CNIS e Carteiras de Trabalho', required: true, hint: 'Para verificar qualidade de segurado e carência.' },
    ],
  },
  {
    slug: 'aposentadoria-idade',
    title: 'Aposentadoria por Idade Urbana',
    shortTitle: 'Aposentadoria por Idade',
    category: 'aposentadoria',
    categoryLabel: 'Aposentadoria',
    summary: 'Benefício para trabalhadores urbanos que atingiram a idade mínima e o tempo mínimo de contribuição exigidos pelas regras atuais.',
    whatIsIt:
      'A aposentadoria programada por idade urbana protege o trabalhador que contribuiu ao INSS durante a vida laboral e alcançou a idade mínima prevista após a Reforma da Previdência (ou regras de transição aplicáveis).',
    whoCanApply: [
      'Trabalhadores urbanos (CLT, autônomos, MEIs, facultativos) com idade e tempo de contribuição completos.',
    ],
    legalRequirements: [
      'Regra geral atual: 65 anos de idade para homens e 62 anos de idade para mulheres.',
      'Tempo mínimo de contribuição e carência de 180 contribuições mensais (15 anos) para quem já era filiado ou conforme regra aplicável (20 anos para homens filiados após a EC 103/2019).',
      'Regularidade dos vínculos e salários de contribuição no extrato CNIS.',
    ],
    howToApply: [
      'Acesse o Meu INSS (gov.br/meuinss) e utilize o serviço "Simular Aposentadoria" antes de protocolar.',
      'Confira seu Extrato CNIS para verificar se não faltam vínculos da Carteira de Trabalho.',
      'Clique em "Pedir Aposentadoria por Idade" e anexe os documentos solicitados.',
    ],
    howToTrack: [
      'Acompanhe pelo Meu INSS em "Consultar Pedidos" ou ligando para 135.',
    ],
    whenDenied: [
      'O motivo mais comum é vínculo trabalhista não registrado no CNIS ou contribuição paga em código incorreto/atraso.',
      'Reúna Carteira de Trabalho física, carnês GPS, holerites ou PPP e solicite acerto de vínculos ou recurso.',
    ],
    officialLinks: [
      { label: 'Simular no Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Regras de Aposentadoria — INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF', required: true, hint: 'Documento pessoal oficial.' },
      { id: 'cnis', label: 'Extrato Previdenciário (CNIS) conferido', required: true, hint: 'Emitido gratuitamente no Meu INSS.' },
      { id: 'ctps', label: 'Todas as Carteiras de Trabalho (físicas e digitais)', required: true, hint: 'Comprovam vínculos caso o CNIS esteja incompleto.' },
      { id: 'gps', label: 'Carnês de contribuição (GPS) ou comprovantes de MEI (DAS)', required: false, hint: 'Para quem contribuiu como autônomo, facultativo ou MEI.' },
    ],
  },
  {
    slug: 'aposentadoria-rural',
    title: 'Aposentadoria por Idade Rural',
    shortTitle: 'Aposentadoria Rural',
    category: 'aposentadoria',
    categoryLabel: 'Aposentadoria',
    summary: 'Aposentadoria com redução de 5 anos na idade mínima para trabalhadores rurais e segurados especiais da agricultura familiar.',
    whatIsIt:
      'Destinada a trabalhadores do campo, pescadores artesanais e agricultores familiares em regime de economia familiar que comprovem atividade rural pelo período exigido em lei.',
    whoCanApply: [
      'Homens com 60 anos ou mais e mulheres com 55 anos ou mais que comprovem atividade rural.',
      'Segurados especiais (agricultura familiar, extrativismo, pesca artesanal) ou empregados rurais.',
    ],
    legalRequirements: [
      'Idade mínima: 60 anos (homem) e 55 anos (mulher).',
      'Comprovação de efetivo exercício de atividade rural por pelo menos 180 meses (15 anos), ainda que de forma descontínua.',
      'Autodeclaração rural preenchida corretamente e início de prova material (documentos da época).',
    ],
    howToApply: [
      'Reúna documentos antigos e recentes que comprovem ligação com o campo.',
      'Preencha a Autodeclaração do Segurado Especial no Meu INSS ou com apoio do sindicato rural / CRAS.',
      'Protocole "Aposentadoria por Idade Rural" no Meu INSS ou 135.',
    ],
    howToTrack: [
      'Acompanhe no Meu INSS se foi solicitada entrevista rural ou apresentação de documentos adicionais.',
    ],
    whenDenied: [
      'Negativas comuns ocorrem por falta de documentos contemporâneos ao período trabalhado ou vínculos urbanos longos de membro da família.',
      'Reúna novos documentos rurais (notas de produtor, CAF/DAP, certidão de casamento, histórico escolar rural, ITR) e avalie recurso ou apoio da DPU.',
    ],
    officialLinks: [
      { label: 'Meu INSS — Aposentadoria Rural', url: 'https://www.gov.br/meuinss' },
      { label: 'Portal INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF', required: true, hint: 'Documentos pessoais.' },
      { id: 'autodeclaracao', label: 'Autodeclaração de Segurado Especial preenchida', required: true, hint: 'Formulário oficial disponível no Meu INSS.' },
      { id: 'provas-rurais', label: 'Documentos rurais (CAF/DAP, notas fiscais de produção, contratos de arrendamento, ITR)', required: true, hint: 'Quanto mais períodos cobertos ao longo dos 15 anos, melhor.' },
      { id: 'docs-civis', label: 'Certidão de casamento, nascimento de filhos ou título eleitoral com profissão lavrador/agricultor', required: false, hint: 'Excelentes inícios de prova material.' },
    ],
  },
  {
    slug: 'aposentadoria-pcd',
    title: 'Aposentadoria da Pessoa com Deficiência',
    shortTitle: 'Aposentadoria PcD',
    category: 'aposentadoria',
    categoryLabel: 'Aposentadoria',
    summary: 'Aposentadoria com critérios reduzidos de idade ou tempo de contribuição para segurados do INSS com deficiência (LC 142/2013).',
    whatIsIt:
      'Modalidade diferenciada para quem contribui para o INSS e possui deficiência física, mental, intelectual ou sensorial, oferecendo redução na idade ou no tempo de contribuição conforme o grau (leve, moderado ou grave).',
    whoCanApply: [
      'Segurados do INSS com deficiência que cumpram os requisitos da Lei Complementar 142/2013.',
    ],
    legalRequirements: [
      'Por idade: 60 anos (homens) e 55 anos (mulheres), com mínimo de 15 anos de contribuição na condição de pessoa com deficiência.',
      'Por tempo de contribuição: varia conforme grau da deficiência avaliado em perícia médica e avaliação social do INSS (ex.: 25/20 anos grave; 29/24 moderado; 33/28 leve).',
      'Comprovação documental da época em que a deficiência já existia durante as contribuições.',
    ],
    howToApply: [
      'Separe documentos médicos antigos e atuais que comprovem desde quando existe a deficiência.',
      'Solicite "Aposentadoria da Pessoa com Deficiência" (por Idade ou Tempo de Contribuição) no Meu INSS.',
      'Compareça à perícia médica e avaliação social agendadas.',
    ],
    howToTrack: [
      'Acompanhe os agendamentos e resultado da avaliação biopsicossocial pelo Meu INSS ou 135.',
    ],
    whenDenied: [
      'Verifique se o INSS não reconheceu o período como pessoa com deficiência por falta de laudos antigos.',
      'Busque prontuários médicos antigos, exames ou atestados admissionais (PCD/cota) para comprovar a data de início.',
    ],
    periciaGuidance:
      'Além dos laudos atuais, leve qualquer documento médico antigo (receitas, exames, laudo de admissão por cota PcD, carteira de passe livre) que ajude a comprovar há quantos anos você convive com a deficiência.',
    officialLinks: [
      { label: 'Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Carta de Serviços Gov.br', url: 'https://www.gov.br/pt-br/servicos' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF', required: true, hint: 'Identificação civil.' },
      { id: 'cnis-ctps', label: 'CNIS e Carteiras de Trabalho', required: true, hint: 'Comprovam contribuições e vínculos como PcD se houver.' },
      { id: 'laudos-antigos', label: 'Laudos antigos e atuais que comprovem a deficiência ao longo do tempo', required: true, hint: 'Fundamentais para definir o início da condição PcD.' },
    ],
  },
  {
    slug: 'pensao-por-morte',
    title: 'Pensão por Morte',
    shortTitle: 'Pensão por Morte',
    category: 'familia',
    categoryLabel: 'Benefícios Familiares',
    summary: 'Benefício pago aos dependentes do segurado que faleceu (estivesse aposentado ou mantendo qualidade de segurado).',
    whatIsIt:
      'A pensão por morte assegura amparo financeiro aos dependentes econômicos de trabalhador ou aposentado segurado pelo INSS após seu falecimento.',
    whoCanApply: [
      'Cônjuge ou companheiro(a) em união estável.',
      'Filhos não emancipados menores de 21 anos, ou de qualquer idade se inválidos ou com deficiência intelectual, mental ou grave.',
      'Pais ou irmãos menores/inválidos que comprovem dependência econômica (na ausência dos dependentes da classe anterior).',
    ],
    legalRequirements: [
      'Óbito ou morte presumida declarada judicialmente.',
      'Qualidade de segurado do falecido na data do óbito (ou já estar aposentado / com direito adquirido).',
      'Comprovação do vínculo familiar e/ou dependência econômica conforme a classe do dependente.',
      'Atenção ao prazo: para receber desde a data do óbito, há prazos específicos (em regra até 90 dias após o óbito, ou 180 dias para filhos menores de 16 anos); pedidos após esse prazo passam a valer da data do requerimento.',
    ],
    howToApply: [
      'Reúna a Certidão de Óbito, documentos do falecido e provas de casamento, união estável ou filiação.',
      'Acesse o Meu INSS (gov.br/meuinss) ou ligue 135 e escolha "Pedir Pensão por Morte".',
    ],
    howToTrack: [
      'Acompanhe em "Consultar Pedidos" no Meu INSS para responder rapidamente se o INSS pedir provas adicionais de união estável.',
    ],
    whenDenied: [
      'Principais causas: falta de qualidade de segurado do falecido na data do óbito ou insuficiência de provas de união estável.',
      'Reúna provas contemporâneas da união (conta conjunta, endereço comum, declaração de IR, certidão de filhos) ou analise contribuições em aberto.',
    ],
    officialLinks: [
      { label: 'Pedir no Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Portal Oficial do INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'certidao-obito', label: 'Certidão de Óbito do segurado falecido', required: true, hint: 'Documento obrigatório.' },
      { id: 'docs-falecido', label: 'CPF, RG e Carteira de Trabalho / CNIS do falecido', required: true, hint: 'Comprova vínculos previdenciários.' },
      { id: 'docs-dependente', label: 'RG ou CIN e CPF de todos os dependentes requerentes', required: true, hint: 'De quem solicita a pensão.' },
      { id: 'prova-vinculo', label: 'Certidão de casamento, nascimento dos filhos ou provas de união estável', required: true, hint: 'Comprovantes de convivência nos últimos 2 anos antes do óbito.' },
    ],
  },
  {
    slug: 'salario-maternidade',
    title: 'Salário-Maternidade',
    shortTitle: 'Salário-Maternidade',
    category: 'familia',
    categoryLabel: 'Benefícios Familiares',
    summary: 'Benefício pago durante o afastamento por nascimento de filho, adoção, guarda judicial para fins de adoção ou aborto não criminoso.',
    whatIsIt:
      'Garante renda à segurada (ou segurado adotante) durante o período de licença por nascimento, adoção ou situações gestacionais previstas em lei.',
    whoCanApply: [
      'Trabalhadoras com carteira assinada (pago via empresa), desempregadas com qualidade de segurada, MEIs, contribuintes individuais, facultativas, domésticas e seguradas especiais rurais.',
      'Também se aplica ao adotante em caso de adoção ou guarda para fins de adoção.',
    ],
    legalRequirements: [
      'Fato gerador: parto, adoção, guarda judicial para adoção, natimorto ou aborto não criminoso.',
      'Qualidade de segurado na data do evento.',
      'Observação importante: verifique regras atualizadas de carência no portal oficial do INSS, pois decisões recentes impactaram a exigência de 10 contribuições para contribuintes individuais/MEI/facultativas.',
    ],
    howToApply: [
      'Se tiver carteira assinada ativa por nascimento de filho, solicite diretamente no RH da empresa.',
      'Nos demais casos (desempregada segurada, MEI, autônoma, doméstica, rural ou adoção), peça pelo Meu INSS (gov.br/meuinss) ou 135.',
    ],
    howToTrack: [
      'Acompanhe em "Consultar Pedidos" no Meu INSS.',
    ],
    whenDenied: [
      'Verifique se a negativa alegou perda da qualidade de segurada ou divergência na certidão.',
      'Confira o extrato CNIS e datas de demissão para validar se estava dentro do período de graça.',
    ],
    officialLinks: [
      { label: 'Pedir no Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Portal Oficial do INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF da requerente', required: true, hint: 'Identificação pessoal.' },
      { id: 'certidao-nasc', label: 'Certidão de Nascimento da criança ou Termo de Guarda/Adoção', required: true, hint: 'Ou atestado médico a partir de 28 dias antes do parto.' },
      { id: 'cnis-ctps', label: 'Carteira de Trabalho e Extrato CNIS', required: true, hint: 'Para verificar qualidade de segurada e período de graça.' },
    ],
  },
  {
    slug: 'auxilio-acidente',
    title: 'Auxílio-Acidente',
    shortTitle: 'Auxílio-Acidente',
    category: 'incapacidade',
    categoryLabel: 'Incapacidade',
    summary: 'Indenização mensal ao segurado que sofreu acidente e ficou com sequela definitiva que reduz sua capacidade para o trabalho habitual.',
    whatIsIt:
      'Diferente do auxílio por incapacidade temporária, o auxílio-acidente tem natureza indenizatória: a pessoa pode continuar trabalhando normalmente e receber o benefício cumulativamente até se aposentar.',
    whoCanApply: [
      'Empregados com carteira assinada, trabalhadores avulsos, empregados domésticos e segurados especiais rurais.',
      '(Contribuintes individuais e facultativos não têm direito previsto em lei ao auxílio-acidente).',
    ],
    legalRequirements: [
      'Qualidade de segurado na data do acidente (de trabalho ou de qualquer natureza).',
      'Consolidação das lesões resultando em sequela definitiva que reduza a capacidade para o trabalho habitual, comprovada em perícia médica do INSS.',
      'Não exige carência mínima.',
    ],
    howToApply: [
      'Muitas vezes é analisado após a alta do auxílio por incapacidade temporária; se não foi concedido automaticamente, solicite no Meu INSS ou 135.',
    ],
    howToTrack: [
      'Consulte agendamentos de perícia e resultados em "Consultar Pedidos" no Meu INSS.',
    ],
    whenDenied: [
      'A negativa costuma ocorrer quando o perito entende que não houve sequela definitiva ou redução laboral.',
      'Apresente laudos ortopédicos/especializados e exames pós-alta descrevendo a limitação permanente na função desempenhada.',
    ],
    periciaGuidance:
      'Leve exames realizados após o fim do tratamento inicial (alta médica) que comprovem a sequela permanente e explique ao perito quais movimentos ou esforços da sua profissão ficaram prejudicados.',
    officialLinks: [
      { label: 'Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'Portal INSS', url: 'https://www.gov.br/inss' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF', required: true, hint: 'Identificação oficial.' },
      { id: 'laudo-sequela', label: 'Relatório médico detalhando sequela consolidada e limitação laboral', required: true, hint: 'Importante descrever sua atividade habitual.' },
      { id: 'cat-bo', label: 'CAT, Boletim de Ocorrência ou prontuário de emergência da época do acidente', required: true, hint: 'Comprova a ocorrência do acidente.' },
      { id: 'cnis', label: 'Carteira de Trabalho e Extrato CNIS', required: true, hint: 'Comprovam categoria de segurado.' },
    ],
  },
  {
    slug: 'auxilio-inclusao',
    title: 'Auxílio-Inclusão',
    shortTitle: 'Auxílio-Inclusão',
    category: 'inclusao',
    categoryLabel: 'Inclusão e Outros',
    summary: 'Benefício de meio salário mínimo para pessoa com deficiência que recebia BPC/LOAS e ingressa no mercado de trabalho formal.',
    whatIsIt:
      'Criado para incentivar a entrada no mercado de trabalho sem insegurança financeira, o Auxílio-Inclusão paga 50% do valor do BPC para quem tem deficiência moderada ou grave, recebia BPC e passa a exercer atividade remunerada.',
    whoCanApply: [
      'Pessoas com deficiência moderada ou grave que recebam BPC (ou tenham recebido nos últimos 5 anos) e passem a trabalhar com remuneração de até 2 salários mínimos.',
    ],
    legalRequirements: [
      'Ter deficiência de grau moderado ou grave.',
      'Receber BPC ativo ou tê-lo recebido nos 5 anos anteriores ao início do trabalho remunerado.',
      'Iniciar atividade remunerada que enquadre como segurado obrigatório do RGPS/RPPS com remuneração mensal de até 2 salários mínimos.',
      'Manter inscrição atualizada no Cadastro Único e critérios de renda familiar aplicáveis.',
    ],
    howToApply: [
      'Ao conseguir emprego formal ou iniciar contribuição como segurado obrigatório, solicite o "Auxílio-Inclusão" no Meu INSS (gov.br/meuinss) ou 135.',
      'O BPC será suspenso enquanto receber o Auxílio-Inclusão, podendo ser reativado se o emprego terminar.',
    ],
    howToTrack: [
      'Acompanhe a análise pelo Meu INSS em "Consultar Pedidos".',
    ],
    whenDenied: [
      'Verifique se o Cadastro Único está atualizado e se o vínculo empregatício já aparece registrado no eSocial/CNIS.',
    ],
    officialLinks: [
      { label: 'Meu INSS — Auxílio-Inclusão', url: 'https://www.gov.br/meuinss' },
      { label: 'MDS — Assistência Social', url: 'https://www.gov.br/mds' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF', required: true, hint: 'Identificação pessoal.' },
      { id: 'contrato-trabalho', label: 'Carteira de Trabalho digital/física ou contrato comprovando remuneração até 2 salários mínimos', required: true, hint: 'Mostra o início da atividade remunerada.' },
      { id: 'cadunico', label: 'Comprovante do Cadastro Único atualizado', required: true, hint: 'Atualize no CRAS se houve mudança de endereço ou trabalho.' },
    ],
  },
  {
    slug: 'outros-beneficios',
    title: 'Outros Benefícios e Serviços Assistenciais',
    shortTitle: 'Outros Benefícios',
    category: 'inclusao',
    categoryLabel: 'Inclusão e Outros',
    summary: 'Orientações sobre Auxílio-Reclusão, Revisão de Benefícios, Cumprimento de Exigências, Acerto de CNIS e Programas do CadÚnico.',
    whatIsIt:
      'Além dos benefícios principais, o INSS e a rede socioassistencial oferecem serviços essenciais como Auxílio-Reclusão para dependentes de baixa renda, Reabilitação Profissional, Acerto de Vínculos no CNIS e acesso a programas vinculados ao Cadastro Único.',
    whoCanApply: [
      'Dependentes de segurado recolhido à prisão em regime fechado de baixa renda (Auxílio-Reclusão).',
      'Cidadãos que precisam corrigir contribuições no CNIS antes de pedir aposentadoria.',
      'Famílias em vulnerabilidade buscando atendimento no CRAS e serviços da Carta Gov.br.',
    ],
    legalRequirements: [
      'Cada serviço possui requisitos próprios definidos pela legislação previdenciária ou assistencial vigente.',
      'Sempre confira os critérios oficiais atualizados no Meu INSS, Portal INSS ou CRAS do seu município.',
    ],
    howToApply: [
      'Consulte a Carta de Serviços Gov.br (gov.br/pt-br/servicos) ou o Meu INSS (gov.br/meuinss).',
      'Para dúvidas presenciais sobre assistência social, procure o CRAS mais próximo.',
    ],
    howToTrack: [
      'Acompanhe solicitações administrativas diretamente no Meu INSS ou telefone 135.',
    ],
    whenDenied: [
      'Solicite a carta de indeferimento completa para entender exatamente qual requisito faltou antes de recorrer ou protocolar novo pedido.',
    ],
    officialLinks: [
      { label: 'Portal INSS', url: 'https://www.gov.br/inss' },
      { label: 'Meu INSS', url: 'https://www.gov.br/meuinss' },
      { label: 'MDS / CadÚnico', url: 'https://www.gov.br/mds' },
      { label: 'Serviços Gov.br', url: 'https://www.gov.br/pt-br/servicos' },
    ],
    checklist: [
      { id: 'doc-id', label: 'RG ou CIN e CPF', required: true, hint: 'Identificação básica.' },
      { id: 'cnis', label: 'Extrato CNIS atualizado (para benefícios do INSS)', required: false, hint: 'Emitido pelo Meu INSS.' },
      { id: 'cadunico', label: 'Folha Resumo do Cadastro Único (para benefícios assistenciais)', required: false, hint: 'Obtida no CRAS.' },
    ],
  },
];

export const DEFAULT_FAQS: CmsFaqItem[] = [
  {
    id: 'faq-1',
    category: 'Sobre a Plataforma',
    question: 'A plataforma Lorito\'s Benefício Negado faz parte do Governo Federal ou do INSS?',
    answer:
      'Não. A Lorito\'s Benefício Negado é uma plataforma independente de orientação, acolhimento e cidadania. Ela não representa o INSS nem o Governo Federal e não garante concessão de benefícios. Todos os pedidos oficiais devem ser realizados diretamente pelo Meu INSS (gov.br/meuinss), telefone 135 ou CRAS.',
    published: true,
  },
  {
    id: 'faq-2',
    category: 'Segurança e Privacidade',
    question: 'Preciso informar meu CPF ou minha senha do Gov.br para usar o verificador?',
    answer:
      'Nunca. Seguindo rigorosamente a LGPD e boas práticas de segurança digital, não solicitamos CPF na consulta inicial e jamais pedimos senhas do Gov.br, códigos bancários ou documentos pessoais confidenciais.',
    published: true,
  },
  {
    id: 'faq-3',
    category: 'BPC/LOAS',
    question: 'Quem nunca contribuiu para o INSS pode ter direito a algum benefício?',
    answer:
      'Sim, em situações específicas. O BPC/LOAS é um benefício assistencial voltado a pessoas com 65 anos ou mais ou pessoas com deficiência de longo prazo cuja família se enquadre nos critérios de baixa renda e esteja inscrita no Cadastro Único (CadÚnico), sem exigir contribuição prévia ao INSS.',
    published: true,
  },
  {
    id: 'faq-4',
    category: 'Perícia Médica',
    question: 'O que é mais importante levar no dia da perícia médica do INSS?',
    answer:
      'Além do documento oficial com foto, leve relatórios médicos recentes, legíveis, com data, assinatura, carimbo e CRM do médico, descrevendo suas limitações práticas para o trabalho ou atividades do dia a dia, junto com exames e receitas atuais.',
    published: true,
  },
  {
    id: 'faq-5',
    category: 'Pedidos Negados',
    question: 'Meu pedido foi negado pelo INSS. Perdi o direito para sempre?',
    answer:
      'Não necessariamente. Uma negativa significa que, com os dados analisados naquele momento, o INSS entendeu não haver preenchimento de algum requisito. Você pode ler a carta de indeferimento, verificar se faltaram documentos ou atualização do CadÚnico, apresentar recurso administrativo no Meu INSS, fazer novo pedido com documentação completa ou buscar apoio gratuito na Defensoria Pública da União (DPU).',
    published: true,
  },
];

export const DEFAULT_NOTICES: CmsNoticeItem[] = [
  {
    id: 'notice-1',
    title: 'Plataforma independente de orientação gratuita ao cidadão',
    body: 'Todas as solicitações oficiais de benefícios continuam sendo gratuitas pelo Meu INSS (gov.br/meuinss), telefone 135 e CRAS do seu município. Nunca forneça sua senha Gov.br a terceiros.',
    severity: 'info',
    published: true,
  },
];

export function getBenefitBySlug(slug: string): BenefitGuide | undefined {
  return BENEFITS_CATALOG.find((b) => b.slug === slug);
}
