import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { OFFICIAL_PORTALS } from '../data/benefitsCatalog';

interface UrlInspectResponse {
  inspectedUrl: string;
  summary: string;
  retrievalStatus?: Array<{
    retrievedUrl?: string;
    urlRetrievalStatus?: string;
  }>;
}

export const UrlInspector: React.FC = () => {
  const [url, setUrl] = useState('https://www.gov.br/inss');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<UrlInspectResponse | null>(null);

  const handleInspect = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setResult(null);

    if (!url.trim()) {
      setErrorMsg('Informe uma URL oficial do Gov.br para inspecionar.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/ai/inspect-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), question: question.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Falha ao inspecionar a URL.');
      }
      setResult(data as UrlInspectResponse);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a inspeção agora.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-[var(--accent-secondary)]">
          Leitura segura de portais oficiais (*.gov.br)
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Inspeção de URL Oficial (Gov.br)
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Verifique se um endereço pertence aos domínios oficiais do Governo Federal e peça ao assistente para resumir e explicar o conteúdo da página em linguagem simples.
        </p>
      </div>

      <form
        onSubmit={handleInspect}
        className="themed-card mt-8 space-y-5 rounded-2xl border p-6 sm:p-8"
      >
        <div>
          <label
            htmlFor="inspect-url-input"
            className="block font-display text-sm font-bold text-[var(--text-primary)]"
          >
            Endereço oficial (HTTPS em gov.br ou planalto.gov.br)
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Globe
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="inspect-url-input"
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.gov.br/inss"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-3 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="tron-glow-accent inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-sm font-bold text-[var(--accent-primary-text)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Inspecionando...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Inspecionar URL</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-[var(--text-muted)]">
            Atalhos dos portais oficiais:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {OFFICIAL_PORTALS.map((portal) => (
              <button
                key={portal.url}
                type="button"
                onClick={() => setUrl(portal.url)}
                className="themed-surface-alt rounded-lg border px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-link)]"
              >
                {portal.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="inspect-url-question"
            className="block font-display text-sm font-bold text-[var(--text-primary)]"
          >
            O que você quer entender nesta página? (opcional)
          </label>
          <input
            id="inspect-url-question"
            type="text"
            maxLength={400}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ex: Quais documentos e requisitos aparecem nesta página oficial?"
            className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
          />
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-4 text-xs text-[var(--accent-soft-text)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Proteção contra golpes: esta ferramenta bloqueia links fora de domínios oficiais brasileiros (*.gov.br e planalto.gov.br) e endereços internos.
          </span>
        </div>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {result && (
        <div className="themed-card mt-6 rounded-2xl border p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent-secondary)]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>Domínio oficial verificado: {result.inspectedUrl}</span>
            </div>
            <a
              href={result.inspectedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
            >
              <span>Abrir página oficial</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
            {result.summary}
          </div>
        </div>
      )}
    </div>
  );
};
