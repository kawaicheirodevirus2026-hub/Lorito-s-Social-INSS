import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageSquareHeart,
  ShieldCheck,
  Accessibility,
  HeartPulse,
  Users,
  Landmark,
  FileCheck2,
  AlertCircle,
  Globe,
} from 'lucide-react';
import { BENEFITS_CATALOG, OFFICIAL_PORTALS } from '../data/benefitsCatalog';
import { PartnersBoard } from './PartnersBoard';
import type {
  AppPage,
  BenefitCategory,
  CmsFaqItem,
  CmsNoticeItem,
} from '../types';

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
  onSelectCategory: (category: BenefitCategory | 'todos') => void;
  onOpenBenefit: (slug: string) => void;
  faqs: CmsFaqItem[];
  notices: CmsNoticeItem[];
  siteName?: string;
  siteTagline?: string;
}

const CATEGORY_CARDS: {
  title: string;
  description: string;
  category: BenefitCategory;
  tintVar: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    title: 'Pessoa com deficiência',
    description: 'Orientação sobre BPC/LOAS e outros direitos assistenciais e previdenciários.',
    category: 'bpc',
    tintVar: 'var(--tint-1)',
    icon: Accessibility,
  },
  {
    title: 'Incapacidade',
    description: 'Auxílio por incapacidade temporária, permanente e auxílio-acidente.',
    category: 'incapacidade',
    tintVar: 'var(--tint-2)',
    icon: HeartPulse,
  },
  {
    title: 'Benefícios familiares',
    description: 'Pensão por morte, salário-maternidade e amparo aos dependentes.',
    category: 'familia',
    tintVar: 'var(--tint-3)',
    icon: Users,
  },
  {
    title: 'Aposentadorias',
    description: 'Idade urbana, modalidade rural e aposentadoria da pessoa com deficiência.',
    category: 'aposentadoria',
    tintVar: 'var(--tint-4)',
    icon: Landmark,
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectCategory,
  onOpenBenefit,
  faqs,
  notices,
  siteName = "Lorito's Benefício Negado",
  siteTagline = 'Orientação, acolhimento e cidadania',
}) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  const extraNotices = notices.filter((n) => n.published).slice(1);
  const publishedFaqs = faqs.filter((f) => f.published);

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {extraNotices.length > 0 && (
        <div className="border-b border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)]">
          <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-2.5 text-xs text-[var(--accent-soft-text)] sm:px-6 lg:px-8">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
            <div>
              <span className="font-semibold">{extraNotices[0].title}: </span>
              <span>{extraNotices[0].body}</span>
            </div>
          </div>
        </div>
      )}

      {/* Hero Split */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/Emblema_Lorito_s_Social_INSS_cd507ad9.png"
                  alt={`Emblema oficial ${siteName}`}
                  className="h-14 w-14 shrink-0 rounded-full object-contain sm:h-16 sm:w-16"
                />
                <div>
                  <p className="font-display text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                    {siteName}
                  </p>
                  <p className="text-sm font-semibold text-[var(--accent-secondary)]">
                    {siteTagline}
                  </p>
                </div>
              </div>
              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-[var(--text-primary)] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.12 }}
              >
                Conheça seus direitos. Encontre orientação.
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
                Estamos aqui para ajudar você a entender os benefícios sociais e previdenciários do INSS em linguagem simples, organizar seus documentos e preparar cada passo antes de procurar os canais oficiais.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('verificador')}
                  className="tron-glow-accent inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-[var(--accent-primary)] px-7 py-3.5 text-base font-bold text-[var(--accent-primary-text)] transition-colors hover:bg-[var(--accent-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-link)]"
                >
                  <span>Descubra seus possíveis direitos</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('assistente')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-3.5 text-base font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-alt)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-link)]"
                >
                  <MessageSquareHeart className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
                  <span>Conversar com o assistente</span>
                </button>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-[var(--text-muted)]">
                Plataforma independente e gratuita. Não representamos o Governo Federal nem o INSS, não solicitamos senha do Gov.br e não garantimos concessão de benefícios.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-72 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] lg:h-full lg:min-h-[380px]">
                <img
                  src="/src/assets/images/hero_civic_acolhimento_1796610851376.jpg"
                  alt="Especialista em orientação social acolhendo cidadã com documentos organizados em ambiente iluminado"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column category spotlight below hero */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => {
                    onSelectCategory(card.category);
                    onNavigate('beneficios');
                  }}
                  style={{ backgroundColor: card.tintVar }}
                  className="tron-ring-hover group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] p-6 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-link)]"
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-primary-text)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
                      {card.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {card.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-link)]">
                    <span>Explorar orientações</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Assistant & Capabilities Workflow */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="themed-card flex flex-col justify-between rounded-2xl border p-8 lg:col-span-7">
            <div>
              <p className="text-sm font-semibold text-[var(--accent-link)]">
                Lorito&apos;s Assistente Social
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl text-balance">
                Conversa simples, perguntas progressivas e orientação prática
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
                Nosso assistente virtual conversa em português acessível, diferencia o que você já confirmou do que ainda precisa ser verificado no Meu INSS e ajuda você a montar seu plano de documentos.
              </p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                    01. Análise inicial de direitos
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Questionário sobre idade, contribuições, renda familiar e condições de saúde ou deficiência.
                  </p>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                    02. Checklist e perícia médica
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Lista personalizada de documentos, laudos, exames e preparo para perícia ou CRAS.
                  </p>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                    03. Apoio para pedidos negados
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Explicação clara da carta de indeferimento e caminhos oficiais de recurso ou novo pedido.
                  </p>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                    04. Inspeção de URLs Gov.br e LGPD
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Confira páginas oficiais do Governo Federal e salve seu planejamento com segurança.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('assistente')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-secondary)] px-5 py-2.5 text-sm font-bold text-[var(--accent-secondary-text)] transition-colors hover:bg-[var(--accent-secondary-hover)]"
              >
                <span>Iniciar conversa com o Lorito&apos;s</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('negativa')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-alt)]"
              >
                <span>Meu benefício foi negado</span>
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:col-span-5">
            <div className="themed-card overflow-hidden rounded-2xl border">
              <div className="h-48 overflow-hidden bg-[var(--bg-surface-alt)]">
                <img
                  src="/src/assets/images/beneficio_deficiencia_acolhimento_1796610853068.jpg"
                  alt="Cidadã em cadeira de rodas e familiar organizando pastas e laudos médicos"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Organize laudos e documentos antes da perícia
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Use nosso organizador interativo para marcar cada comprovante como pendente ou providenciado.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('documentos')}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-link)] hover:underline"
                >
                  <span>Abrir organizador de documentos</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="themed-card overflow-hidden rounded-2xl border">
              <div className="h-48 overflow-hidden bg-[var(--bg-surface-alt)]">
                <img
                  src="/src/assets/images/assistente_orientacao_digital_1796610853458.jpg"
                  alt="Pessoa lendo orientações claras em tablet com pastas organizadas"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Acompanhamento seguro e gratuito
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Não exigimos CPF para consultar direitos e seus dados privados são protegidos pela LGPD.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Preview */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[var(--accent-secondary)]">
                Catálogo completo
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                Benefícios disponíveis para consulta
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('todos');
                onNavigate('beneficios');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-link)] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Ver todos os 12 guias</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS_CATALOG.slice(0, 6).map((benefit) => (
              <button
                key={benefit.slug}
                type="button"
                onClick={() => onOpenBenefit(benefit.slug)}
                className="tron-ring-hover flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-6 text-left transition-colors hover:bg-[var(--bg-surface)]"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--accent-link)]">
                    {benefit.categoryLabel}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[var(--text-primary)]">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {benefit.summary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <FileCheck2 className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                  <span>Ver requisitos e documentos</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Serenidade / Official Portals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="themed-card overflow-hidden rounded-2xl border lg:col-span-5">
            <img
              src="/src/assets/images/beneficio_aposentadoria_serenidade_1796610852327.jpg"
              alt="Casal brasileiro de idosos em varanda iluminada organizando documentos com tranquilidade"
              referrerPolicy="no-referrer"
              className="h-64 w-full object-cover lg:h-full"
            />
          </div>

          <div className="themed-card flex flex-col justify-center rounded-2xl border p-8 lg:col-span-7">
            <p className="text-sm font-semibold text-[var(--accent-secondary)]">
              Fontes oficiais e transparência
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              Orientações gratuitas conectadas aos canais oficiais
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              Todas as informações desta plataforma têm como referência os portais oficiais do Governo Federal. Quando você estiver pronto, realize sua solicitação diretamente sem intermediários pagos.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {OFFICIAL_PORTALS.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tron-ring-hover themed-surface-alt flex flex-col justify-between rounded-xl border p-4 transition-colors hover:bg-[var(--bg-surface)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {portal.name}
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {portal.description}
                  </p>
                </a>
              ))}
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => onNavigate('inspecao-url')}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--accent-link)] hover:bg-[var(--bg-surface-alt)]"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span>Inspecionar e resumir uma página oficial Gov.br</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold text-[var(--accent-link)]">
              Dúvidas comuns
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              Perguntas frequentes
            </h2>
          </div>

          <div className="themed-surface-alt mt-8 divide-y divide-[var(--border-subtle)] rounded-2xl border">
            {publishedFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="p-5 sm:p-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <div>
                      <span className="block text-xs font-semibold text-[var(--accent-secondary)]">
                        {faq.category}
                      </span>
                      <span className="mt-1 block font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {faq.question}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Independence & LGPD callout */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-base font-bold text-[var(--accent-soft-text)]">
                  Plataforma independente e adequada à LGPD
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Nenhuma consulta inicial exige CPF, e nenhuma área solicita senha Gov.br. A análise apenas orienta possibilidades que devem ser conferidas nos canais oficiais do INSS ou CRAS.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('privacidade')}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] whitespace-nowrap shrink-0"
            >
              Ler política LGPD
            </button>
          </div>
        </div>
      </section>

      <PartnersBoard />
    </div>
  );
};
