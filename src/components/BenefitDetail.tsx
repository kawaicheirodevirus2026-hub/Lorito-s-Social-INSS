import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  MessageSquareHeart,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { getBenefitBySlug } from '../data/benefitsCatalog';
import type { AppPage, CmsBenefitOverride } from '../types';

interface BenefitDetailProps {
  slug: string;
  cmsOverrides: CmsBenefitOverride[];
  onBack: () => void;
  onOpenChecklist: (slug: string) => void;
  onStartAssistant: (contextText: string) => void;
  onNavigate: (page: AppPage) => void;
}

export const BenefitDetail: React.FC<BenefitDetailProps> = ({
  slug,
  cmsOverrides,
  onBack,
  onOpenChecklist,
  onStartAssistant,
  onNavigate,
}) => {
  const baseBenefit = getBenefitBySlug(slug);
  if (!baseBenefit) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="font-display text-xl font-bold text-[var(--text-primary)]">
          Benefício não encontrado
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-primary-text)]"
        >
          Voltar ao catálogo
        </button>
      </div>
    );
  }

  const override = cmsOverrides.find((o) => o.slug === baseBenefit.slug);
  const title = override?.title || baseBenefit.title;
  const summary = override?.summary || baseBenefit.summary;
  const statusNote = override?.statusNote || '';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Voltar para o Catálogo de Benefícios</span>
      </button>

      <div className="themed-card mt-6 rounded-2xl border p-6 sm:p-8">
        <p className="text-sm font-semibold text-[var(--accent-secondary)]">
          {baseBenefit.categoryLabel} · Guia informativo gratuito
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)]">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          {summary}
        </p>

        {statusNote && (
          <div className="mt-4 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-4 text-sm text-[var(--accent-soft-text)]">
            <span className="font-bold">Nota de atualização editorial: </span>
            {statusNote}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onOpenChecklist(baseBenefit.slug)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-secondary)] px-5 py-2.5 text-sm font-bold text-[var(--accent-secondary-text)] hover:bg-[var(--accent-secondary-hover)]"
          >
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            <span>Abrir checklist de documentos</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onStartAssistant(
                `Estou consultando o guia sobre "${title}". Gostaria de tirar dúvidas sobre requisitos e documentos para este benefício.`,
              )
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
          >
            <MessageSquareHeart className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>Perguntar ao Lorito&apos;s Assistente</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="themed-card rounded-2xl border p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            1. O que é o benefício
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {baseBenefit.whatIsIt}
          </p>
        </section>

        <section className="themed-card rounded-2xl border p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            2. Quem pode solicitar
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)] sm:text-base">
            {baseBenefit.whoCanApply.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="themed-card rounded-2xl border p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            3. Requisitos legais
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)] sm:text-base">
            {baseBenefit.legalRequirements.map((req, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="themed-card rounded-2xl border p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            4. Documentos necessários
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)] sm:text-base">
            {baseBenefit.checklist.map((docItem) => (
              <li key={docItem.id} className="flex items-start gap-2">
                <FileCheck2 className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                <div>
                  <span className="font-medium text-[var(--text-primary)]">{docItem.label}</span>
                  <span className="block text-xs text-[var(--text-muted)]">{docItem.hint}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="themed-card rounded-2xl border p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            5. Como solicitar
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--text-secondary)] sm:text-base">
            {baseBenefit.howToApply.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="themed-card rounded-2xl border p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            6. Como acompanhar o pedido
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)] sm:text-base">
            {baseBenefit.howToTrack.map((track, i) => (
              <li key={i}>{track}</li>
            ))}
          </ul>
        </section>
      </div>

      {baseBenefit.periciaGuidance && (
        <section className="mt-6 rounded-2xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-6">
          <div className="flex items-start gap-3">
            <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--accent-soft-text)]">
                Orientação para perícia médica e avaliação social
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {baseBenefit.periciaGuidance}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="themed-card mt-6 rounded-2xl border p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              7. O que fazer quando o pedido é negado
            </h2>
            <ul className="mt-2.5 space-y-2 text-sm text-[var(--text-secondary)] sm:text-base">
              {baseBenefit.whenDenied.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('negativa')}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-link)] hover:underline"
            >
              <span>Analisar um pedido negado com IA</span>
            </button>
          </div>
        </div>
      </section>

      <section className="themed-surface-alt mt-6 rounded-2xl border p-6">
        <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
          Links oficiais para consulta e solicitação
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {baseBenefit.officialLinks.map((link) => (
            <a
              key={link.url + link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--accent-link)] hover:border-[var(--accent-link)]"
            >
              <span>{link.label}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
