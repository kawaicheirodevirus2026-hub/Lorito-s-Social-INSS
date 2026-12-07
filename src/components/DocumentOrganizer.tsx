import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  Circle,
  FileText,
  Loader2,
  Stethoscope,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BENEFITS_CATALOG, getBenefitBySlug } from '../data/benefitsCatalog';
import {
  db,
  doc,
  getDoc,
  handleFirestoreError,
  OperationType,
  serverTimestamp,
  setDoc,
  signInWithGoogle,
  trackAnalyticsEvent,
} from '../lib/firebase';

interface DocumentOrganizerProps {
  user: User | null;
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
}

export const DocumentOrganizer: React.FC<DocumentOrganizerProps> = ({
  user,
  selectedSlug,
  onSelectSlug,
}) => {
  const benefit = getBenefitBySlug(selectedSlug) || BENEFITS_CATALOG[0];
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function loadChecklist() {
      setStatusMessage('');
      if (!user) {
        const localRaw = localStorage.getItem(`lorito_checklist_${benefit.slug}`);
        if (localRaw) {
          try {
            const parsed = JSON.parse(localRaw) as {
              completedIds?: string[];
              notes?: string;
            };
            if (active) {
              setCompletedIds(Array.isArray(parsed.completedIds) ? parsed.completedIds : []);
              setNotes(typeof parsed.notes === 'string' ? parsed.notes : '');
            }
            return;
          } catch {
            // Ignora JSON inválido
          }
        }
        if (active) {
          setCompletedIds([]);
          setNotes('');
        }
        return;
      }

      setLoadingCloud(true);
      const path = `users/${user.uid}/checklists/${benefit.slug}`;
      try {
        const snap = await getDoc(
          doc(db, 'users', user.uid, 'checklists', benefit.slug),
        );
        if (active) {
          if (snap.exists()) {
            const data = snap.data() as {
              completedIds?: string[];
              notes?: string;
            };
            setCompletedIds(Array.isArray(data.completedIds) ? data.completedIds : []);
            setNotes(typeof data.notes === 'string' ? data.notes : '');
          } else {
            setCompletedIds([]);
            setNotes('');
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, path);
      } finally {
        if (active) setLoadingCloud(false);
      }
    }

    void loadChecklist();
    return () => {
      active = false;
    };
  }, [benefit.slug, user]);

  const toggleItem = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id];
      if (!user) {
        localStorage.setItem(
          `lorito_checklist_${benefit.slug}`,
          JSON.stringify({ completedIds: next, notes }),
        );
      }
      return next;
    });
    setStatusMessage('');
  };

  const handleSaveCloud = async () => {
    setSaving(true);
    setStatusMessage('');
    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
      }
      const path = `users/${currentUser.uid}/checklists/${benefit.slug}`;
      try {
        const ref = doc(db, 'users', currentUser.uid, 'checklists', benefit.slug);
        const existing = await getDoc(ref);
        if (existing.exists()) {
          await setDoc(ref, {
            userId: currentUser.uid,
            benefitSlug: benefit.slug.slice(0, 80),
            benefitTitle: benefit.title.slice(0, 160),
            completedIds: completedIds.slice(0, 30),
            notes: notes.slice(0, 1000),
            createdAt: existing.data().createdAt,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            userId: currentUser.uid,
            benefitSlug: benefit.slug.slice(0, 80),
            benefitTitle: benefit.title.slice(0, 160),
            completedIds: completedIds.slice(0, 30),
            notes: notes.slice(0, 1000),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setStatusMessage('Checklist salvo na sua conta com segurança.');
        void trackAnalyticsEvent('checklist_atualizado', benefit.slug);
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, path);
      }
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Erro ao salvar checklist.',
      );
    } finally {
      setSaving(false);
    }
  };

  const totalCount = benefit.checklist.length;
  const doneCount = benefit.checklist.filter((c) =>
    completedIds.includes(c.id),
  ).length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-[var(--accent-secondary)]">
          Checklist interativo e preparo para perícia
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Organizador de Documentos
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Escolha o benefício que deseja preparar e marque cada documento como pendente ou providenciado. Não enviamos nem armazenamos arquivos confidenciais ou fotos de documentos.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <div className="themed-card rounded-2xl border p-4">
            <h2 className="px-2 font-display text-sm font-bold text-[var(--text-primary)]">
              Selecione o benefício
            </h2>
            <div className="mt-3 space-y-1">
              {BENEFITS_CATALOG.map((item) => {
                const active = item.slug === benefit.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onSelectSlug(item.slug)}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)] font-semibold text-[var(--accent-primary-text)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <div className="space-y-6 lg:col-span-8">
          <div className="themed-card rounded-2xl border p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[var(--accent-link)]">
                  {benefit.categoryLabel}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                  {benefit.title}
                </h2>
              </div>

              <div className="text-right">
                <span className="font-mono text-lg font-bold text-[var(--accent-secondary)] tabular-nums">
                  {doneCount}/{totalCount}
                </span>
                <p className="text-xs text-[var(--text-muted)]">Providenciados</p>
              </div>
            </div>

            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[var(--bg-surface-alt)]">
              <div
                className="h-full rounded-full bg-[var(--accent-secondary)] transition-all duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>

            {loadingCloud ? (
              <div className="mt-8 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Carregando seu checklist salvo...</span>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {benefit.checklist.map((item) => {
                  const checked = completedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                        checked
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-soft-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]'
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2
                          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-secondary)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-muted)]"
                          aria-hidden="true"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold sm:text-base ${
                              checked
                                ? 'text-[var(--accent-soft-text)] line-through'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {item.label}
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              checked ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {checked
                              ? 'Providenciado'
                              : item.required
                              ? 'Pendente · Essencial'
                              : 'Pendente · Se aplicável'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                          {item.hint}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-6">
              <label
                htmlFor="checklist-notes"
                className="flex items-center gap-1.5 font-display text-sm font-bold text-[var(--text-primary)]"
              >
                <FileText className="h-4 w-4 text-[var(--accent-link)]" aria-hidden="true" />
                <span>Anotações pessoais (ex.: consultas agendadas, documentos a pedir no CRAS)</span>
              </label>
              <textarea
                id="checklist-notes"
                rows={3}
                maxLength={1000}
                value={notes}
                onChange={(e) => {
                  const val = e.target.value;
                  setNotes(val);
                  if (!user) {
                    localStorage.setItem(
                      `lorito_checklist_${benefit.slug}`,
                      JSON.stringify({ completedIds, notes: val }),
                    );
                  }
                }}
                placeholder="Ex: Pedir relatório médico atualizado na próxima terça-feira..."
                className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveCloud}
                className="tron-glow-accent inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving
                    ? 'Salvando...'
                    : user
                    ? 'Salvar progresso no Painel'
                    : 'Entrar com Google e salvar progresso'}
                </span>
              </button>

              {statusMessage && (
                <p className="text-sm font-semibold text-[var(--accent-secondary)]">
                  {statusMessage}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-6">
            <div className="flex items-start gap-3">
              <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--accent-soft-text)]">
                  Orientação prática para perícia médica e avaliação social
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {benefit.periciaGuidance ||
                    'Organize documentos em pasta plástica na ordem do mais recente para o mais antigo. Confira se laudos e relatórios contêm data, assinatura legível, carimbo com registro do profissional (CRM/CRP/CRESS) e descrição clara das limitações ou histórico.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
