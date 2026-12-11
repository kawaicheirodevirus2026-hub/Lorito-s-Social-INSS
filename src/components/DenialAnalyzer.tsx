import React, { useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BENEFITS_CATALOG } from '../data/benefitsCatalog';
import {
  db,
  doc,
  handleFirestoreError,
  makeSafeId,
  OperationType,
  serverTimestamp,
  setDoc,
  signInWithGoogle,
  trackAnalyticsEvent,
} from '../lib/firebase';
import type { DenialAnalysisInput, DenialAnalysisResult } from '../types';

interface DenialAnalyzerProps {
  user: User | null;
  onStartAssistantWithContext: (contextText: string) => void;
}

export const DenialAnalyzer: React.FC<DenialAnalyzerProps> = ({
  user,
  onStartAssistantWithContext,
}) => {
  const [form, setForm] = useState<DenialAnalysisInput>({
    benefitType: 'BPC/LOAS para Pessoa com Deficiência',
    denialDate: '',
    denialReason: '',
    receivedRequirement: 'Não sei dizer',
    hasDenialLetter: true,
    additionalContext: '',
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<DenialAnalysisResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedNotice('');

    if (!form.benefitType.trim() || !form.denialReason.trim()) {
      setErrorMsg(
        'Por favor, informe qual benefício foi solicitado e qual motivo aparece na decisão.',
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-denial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao analisar pedido negado.');
      }
      setResult(data as DenialAnalysisResult);
      void trackAnalyticsEvent('negativa_analisada', form.benefitType.slice(0, 60));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível analisar a decisão agora.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    setErrorMsg('');
    setSavedNotice('');

    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
      }
      const id = makeSafeId('neg');
      const path = `users/${currentUser.uid}/denialAnalyses/${id}`;
      try {
        await setDoc(doc(db, 'users', currentUser.uid, 'denialAnalyses', id), {
          userId: currentUser.uid,
          benefitType: form.benefitType.slice(0, 120),
          denialDate: (form.denialDate || 'Não informada').slice(0, 32),
          denialReason: form.denialReason.slice(0, 1000),
          hasDenialLetter: form.hasDenialLetter,
          aiGuidance: result.explicacaoMotivo.slice(0, 5000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setSavedNotice('Análise da negativa salva no seu Painel do Usuário.');
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.CREATE, path);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao salvar análise.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-[var(--accent-secondary)]">
          Compreensão de indeferimento e canais de recurso
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Meu benefício foi negado
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Conte o que aparece na carta de indeferimento. A inteligência artificial explica o motivo em linguagem simples, aponta possíveis documentos faltantes e indica os caminhos oficiais.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="themed-card mt-8 space-y-6 rounded-2xl border p-6 sm:p-8"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="denial-benefit"
              className="block font-display text-sm font-bold text-[var(--text-primary)]"
            >
              1. Qual benefício foi solicitado?
            </label>
            <select
              id="denial-benefit"
              value={form.benefitType}
              onChange={(e) =>
                setForm((p) => ({ ...p, benefitType: e.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-link)] focus:outline-none"
            >
              {BENEFITS_CATALOG.map((b) => (
                <option key={b.slug} value={b.title}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="denial-date"
              className="block font-display text-sm font-bold text-[var(--text-primary)]"
            >
              2. Quando aconteceu a negativa?
            </label>
            <input
              id="denial-date"
              type="date"
              value={form.denialDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, denialDate: e.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-link)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="denial-reason"
            className="block font-display text-sm font-bold text-[var(--text-primary)]"
          >
            3. Qual motivo aparece na decisão?
          </label>
          <textarea
            id="denial-reason"
            required
            rows={3}
            maxLength={1000}
            value={form.denialReason}
            onChange={(e) =>
              setForm((p) => ({ ...p, denialReason: e.target.value }))
            }
            placeholder="Ex: 'Renda per capita superior a 1/4 do salário mínimo', 'Não constatação de incapacidade laborativa na perícia' ou 'Falta de qualidade de segurado'..."
            className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="font-display text-sm font-bold text-[var(--text-primary)]">
              4. Você recebeu alguma carta de exigência antes da negativa?
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {['Sim, cumpri a exigência', 'Sim, perdi o prazo ou não entendi', 'Não recebi exigência', 'Não sei dizer'].map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, receivedRequirement: opt }))
                    }
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      form.receivedRequirement === opt
                        ? 'border-[var(--accent-link)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    {opt}
                  </button>
                ),
              )}
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-bold text-[var(--text-primary)]">
              5. Possui a carta de indeferimento em mãos (ou no Meu INSS)?
            </p>
            <div className="mt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, hasDenialLetter: true }))}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
                  form.hasDenialLetter
                    ? 'border-[var(--accent-link)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]'
                }`}
              >
                Sim, possuo
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, hasDenialLetter: false }))
                }
                className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
                  !form.hasDenialLetter
                    ? 'border-[var(--accent-link)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]'
                }`}
              >
                Ainda não baixei
              </button>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="denial-extra"
            className="block font-display text-sm font-bold text-[var(--text-primary)]"
          >
            Detalhes adicionais (opcional — não informe CPF ou senha Gov.br)
          </label>
          <input
            id="denial-extra"
            type="text"
            maxLength={600}
            value={form.additionalContext}
            onChange={(e) =>
              setForm((p) => ({ ...p, additionalContext: e.target.value }))
            }
            placeholder="Ex: Tenho novos exames realizados após a perícia..."
            className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          >
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="tron-glow-accent inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-7 py-3 text-base font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Analisando decisão...</span>
            </>
          ) : (
            <>
              <Scale className="h-5 w-5" aria-hidden="true" />
              <span>Entender motivo e ver próximos passos</span>
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="mt-8 space-y-6">
          <div className="themed-card rounded-2xl border p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Explicação do motivo informado
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {result.explicacaoMotivo}
            </p>

            <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <span className="font-bold">Transparência: </span>
              {result.avisoTransparencia}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-secondary)] px-5 py-2.5 text-sm font-bold text-[var(--accent-secondary-text)] hover:bg-[var(--accent-secondary-hover)] disabled:opacity-60"
              >
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving
                    ? 'Salvando...'
                    : user
                    ? 'Salvar análise no Painel'
                    : 'Entrar e salvar análise'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onStartAssistantWithContext(
                    `Tive um pedido negado de "${form.benefitType}". Motivo informado: "${form.denialReason}".`,
                  )
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
              >
                <span>Conversar com o Lorito&apos;s sobre este recurso</span>
              </button>
            </div>

            {savedNotice && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-secondary)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{savedNotice}</span>
              </p>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="themed-card rounded-2xl border p-6">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                O que pode estar faltando ou desatualizado
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
                {result.oQuePodeEstarFaltando.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="themed-card rounded-2xl border p-6">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Documentos para separar antes de contestar
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                {result.documentosParaSeparar.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="themed-card rounded-2xl border p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Caminhos e canais oficiais possíveis
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {result.caminhosOficiais.map((cam, idx) => (
                <div
                  key={idx}
                  className="themed-surface-alt rounded-xl border p-4"
                >
                  <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                    {cam.titulo}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {cam.descricao}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-4">
              <a
                href="https://www.gov.br/meuinss"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
              >
                <span>Acessar Meu INSS (Recurso / Novo Pedido)</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://www.gov.br/pt-br/servicos"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
              >
                <span>Carta de Serviços Gov.br</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
