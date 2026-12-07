import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  FileCheck2,
  Loader2,
  LogIn,
  LogOut,
  MessageSquareHeart,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  collection,
  db,
  deleteAllUserDataAndAccount,
  deleteDoc,
  doc,
  getDocs,
  handleFirestoreError,
  limit,
  makeSafeId,
  OperationType,
  query,
  serverTimestamp,
  setDoc,
  signInWithGoogle,
  signOutUser,
  where,
} from '../lib/firebase';
import type {
  AppPage,
  PersonalMilestone,
  SavedChatSession,
  SavedChecklist,
  SavedConsultation,
  SavedDenialAnalysis,
} from '../types';

interface UserDashboardProps {
  user: User | null;
  isAdmin: boolean;
  onNavigate: (page: AppPage) => void;
  onOpenBenefit: (slug: string) => void;
  onOpenChecklist: (slug: string) => void;
  onResumeChat: (session: SavedChatSession) => void;
}

const CATEGORY_LABELS: Record<PersonalMilestone['category'], string> = {
  pericia: 'Perícia médica / social',
  protocolo: 'Protocolo Meu INSS',
  documento: 'Providenciar documento',
  recurso: 'Recurso / Contestação',
  cras: 'Atendimento CRAS / CadÚnico',
};

const STATUS_LABELS: Record<PersonalMilestone['status'], string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
};

export const UserDashboard: React.FC<UserDashboardProps> = ({
  user,
  isAdmin,
  onNavigate,
  onOpenBenefit,
  onOpenChecklist,
  onResumeChat,
}) => {
  const [consultations, setConsultations] = useState<SavedConsultation[]>([]);
  const [checklists, setChecklists] = useState<SavedChecklist[]>([]);
  const [milestones, setMilestones] = useState<PersonalMilestone[]>([]);
  const [chatSessions, setChatSessions] = useState<SavedChatSession[]>([]);
  const [denials, setDenials] = useState<SavedDenialAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newCategory, setNewCategory] =
    useState<PersonalMilestone['category']>('pericia');
  const [newNotes, setNewNotes] = useState('');
  const [addingMilestone, setAddingMilestone] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const loadAllUserData = useCallback(async (uid: string) => {
    setLoading(true);
    try {
      const [consSnap, chkSnap, milSnap, chatSnap, denSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, 'users', uid, 'consultations'),
            where('userId', '==', uid),
            limit(30),
          ),
        ),
        getDocs(
          query(
            collection(db, 'users', uid, 'checklists'),
            where('userId', '==', uid),
            limit(30),
          ),
        ),
        getDocs(
          query(
            collection(db, 'users', uid, 'milestones'),
            where('userId', '==', uid),
            limit(50),
          ),
        ),
        getDocs(
          query(
            collection(db, 'users', uid, 'chatSessions'),
            where('userId', '==', uid),
            limit(25),
          ),
        ),
        getDocs(
          query(
            collection(db, 'users', uid, 'denialAnalyses'),
            where('userId', '==', uid),
            limit(25),
          ),
        ),
      ]);

      setConsultations(
        consSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedConsultation, 'id'>) })),
      );
      setChecklists(
        chkSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedChecklist, 'id'>) })),
      );
      setMilestones(
        milSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PersonalMilestone, 'id'>) })),
      );
      setChatSessions(
        chatSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedChatSession, 'id'>) })),
      );
      setDenials(
        denSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedDenialAnalysis, 'id'>) })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadAllUserData(user.uid);
    } else {
      setConsultations([]);
      setChecklists([]);
      setMilestones([]);
      setChatSessions([]);
      setDenials([]);
    }
  }, [user, loadAllUserData]);

  const handleLogin = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Não foi possível entrar agora. Tente novamente.',
      );
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle.trim() || !newDate.trim()) return;
    setAddingMilestone(true);
    const id = makeSafeId('etp');
    const path = `users/${user.uid}/milestones/${id}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'milestones', id), {
        userId: user.uid,
        title: newTitle.trim().slice(0, 160),
        targetDate: newDate.trim().slice(0, 32),
        category: newCategory,
        status: 'pendente',
        notes: newNotes.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewTitle('');
      setNewDate('');
      setNewNotes('');
      await loadAllUserData(user.uid);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setAddingMilestone(false);
    }
  };

  const handleCycleMilestoneStatus = async (item: PersonalMilestone) => {
    if (!user) return;
    const nextStatus: PersonalMilestone['status'] =
      item.status === 'pendente'
        ? 'em_andamento'
        : item.status === 'em_andamento'
        ? 'concluido'
        : 'pendente';

    const path = `users/${user.uid}/milestones/${item.id}`;
    try {
      await setDoc(
        doc(db, 'users', user.uid, 'milestones', item.id),
        {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      setMilestones((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, status: nextStatus } : m)),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleDeleteSubItem = async (
    subcollection: string,
    itemId: string,
  ) => {
    if (!user) return;
    const path = `users/${user.uid}/${subcollection}/${itemId}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, subcollection, itemId));
      await loadAllUserData(user.uid);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setDeletingAccount(true);
    try {
      await deleteAllUserDataAndAccount(user);
      setConfirmDeleteOpen(false);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Erro ao excluir dados da conta.',
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="themed-card rounded-2xl border p-8">
          <p className="text-sm font-semibold text-[var(--accent-secondary)]">
            Cadastro opcional e seguro
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)]">
            Painel do Usuário
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            Você pode usar todas as ferramentas da plataforma sem criar conta. Se quiser salvar suas consultas, organizar documentos na nuvem, registrar datas de perícia e retomar conversas com o assistente, entre com sua conta Google.
          </p>

          <div className="themed-surface-alt mt-6 rounded-xl border p-5 text-sm text-[var(--text-secondary)]">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
              <div className="space-y-1.5">
                <p className="font-bold text-[var(--text-primary)]">
                  Compromisso de privacidade e LGPD
                </p>
                <p>
                  Nunca armazenamos senhas do Gov.br, nunca solicitamos credenciais do Meu INSS e seus dados de saúde ou consultas não são visualizados por administradores. Você pode excluir sua conta e todos os seus dados a qualquer momento.
                </p>
              </div>
            </div>
          </div>

          {authError && (
            <p className="mt-4 text-sm font-medium text-red-600">{authError}</p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleLogin}
              className="tron-glow-accent inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-base font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)]"
            >
              <LogIn className="h-5 w-5" aria-hidden="true" />
              <span>Entrar com Google e concordar com a LGPD</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('privacidade')}
              className="inline-flex min-h-[48px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
            >
              Ver detalhes da LGPD
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="themed-card flex flex-col justify-between gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[var(--accent-secondary)]">
            Painel pessoal protegido (LGPD)
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Olá, {user.displayName || 'Cidadão'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {user.email} · Seus dados privados são visíveis apenas para você.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex min-h-[42px] items-center rounded-lg bg-[var(--accent-secondary)] px-4 py-2 text-sm font-bold text-[var(--accent-secondary-text)]"
            >
              Abrir Painel Administrativo
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-10 flex items-center gap-2 text-base text-[var(--text-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--accent-link)]" aria-hidden="true" />
          <span>Carregando seus registros salvos...</span>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <section className="themed-card rounded-2xl border p-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[var(--accent-link)]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Organizador de etapas e datas importantes
              </h2>
            </div>

            <form onSubmit={handleAddMilestone} className="themed-surface-alt mt-4 space-y-3 rounded-xl border p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex: Perícia médica INSS ou Atualizar CadÚnico"
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as PersonalMilestone['category'])
                  }
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                >
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  maxLength={300}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Observação curta (opcional)"
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
              <button
                type="submit"
                disabled={addingMilestone}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-secondary)] px-4 py-2 text-sm font-bold text-[var(--accent-secondary-text)] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{addingMilestone ? 'Registrando...' : 'Adicionar etapa'}</span>
              </button>
            </form>

            <div className="mt-5 space-y-3">
              {milestones.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">
                  Nenhuma etapa cadastrada ainda. Registre datas de perícia, entrega de documentos ou protocolo no Meu INSS.
                </p>
              ) : (
                milestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[var(--accent-link)]">
                        {CATEGORY_LABELS[m.category]} · <span className="font-mono tabular-nums">{m.targetDate}</span>
                      </p>
                      <p className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
                        {m.title}
                      </p>
                      {m.notes && (
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">{m.notes}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleCycleMilestoneStatus(m)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-secondary)] hover:underline"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Status: {STATUS_LABELS[m.status]} (clique para alterar)</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Excluir etapa ${m.title}`}
                      onClick={() => void handleDeleteSubItem('milestones', m.id)}
                      className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="themed-card rounded-2xl border p-6 lg:col-span-6">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Consultas salvas do verificador
            </h2>
            <div className="mt-4 space-y-3">
              {consultations.length === 0 ? (
                <div className="themed-surface-alt rounded-xl border p-5 text-sm text-[var(--text-secondary)]">
                  <p>Você ainda não salvou nenhuma consulta do verificador.</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('verificador')}
                    className="mt-3 font-bold text-[var(--accent-link)] hover:underline"
                  >
                    Fazer consulta no Verificador Inteligente
                  </button>
                </div>
              ) : (
                consultations.map((c) => (
                  <div
                    key={c.id}
                    className="themed-surface-alt rounded-xl border p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[var(--accent-secondary)]">
                          {c.situation} · {c.ageBracket}
                        </p>
                        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                          {c.aiSummary}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Excluir consulta"
                        onClick={() =>
                          void handleDeleteSubItem('consultations', c.id)
                        }
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {c.suggestedSlugs.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {c.suggestedSlugs.map((slug) => (
                          <button
                            key={slug}
                            type="button"
                            onClick={() => onOpenBenefit(slug)}
                            className="text-xs font-bold text-[var(--accent-link)] hover:underline"
                          >
                            Ver guia: {slug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="themed-card rounded-2xl border p-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Documentos em preparação
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {checklists.length === 0 ? (
                <div className="themed-surface-alt rounded-xl border p-5 text-sm text-[var(--text-secondary)]">
                  <p>Nenhum checklist salvo ainda.</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('documentos')}
                    className="mt-3 font-bold text-[var(--accent-link)] hover:underline"
                  >
                    Abrir Organizador de Documentos
                  </button>
                </div>
              ) : (
                checklists.map((chk) => (
                  <div
                    key={chk.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-4"
                  >
                    <div>
                      <p className="font-display text-base font-bold text-[var(--text-primary)]">
                        {chk.benefitTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                        {chk.completedIds.length} itens marcados como providenciados
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenChecklist(chk.benefitSlug)}
                      className="rounded-lg bg-[var(--accent-soft-bg)] px-3.5 py-2 text-xs font-bold text-[var(--accent-link)] whitespace-nowrap shrink-0"
                    >
                      Abrir checklist
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="themed-card rounded-2xl border p-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Conversas e análises de negativa
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {chatSessions.map((chat) => (
                <div
                  key={chat.id}
                  className="themed-surface-alt flex items-start justify-between gap-3 rounded-xl border p-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--accent-secondary)]">
                      Conversa com Lorito Assistente
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-[var(--text-primary)]">
                      {chat.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {chat.preview}
                    </p>
                    <button
                      type="button"
                      onClick={() => onResumeChat(chat)}
                      className="mt-2 text-xs font-bold text-[var(--accent-link)] hover:underline"
                    >
                      Retomar conversa
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Excluir conversa"
                    onClick={() => void handleDeleteSubItem('chatSessions', chat.id)}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {denials.map((den) => (
                <div
                  key={den.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-amber-500">
                      Análise de pedido negado · {den.denialDate}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-[var(--text-primary)]">
                      {den.benefitType}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {den.aiGuidance}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Excluir análise"
                    onClick={() =>
                      void handleDeleteSubItem('denialAnalyses', den.id)
                    }
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {chatSessions.length === 0 && denials.length === 0 && (
                <p className="text-sm text-[var(--text-muted)]">
                  Suas conversas salvas com o assistente e análises de negativas aparecerão aqui.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      <div className="themed-card mt-10 rounded-2xl border border-red-300 p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Direito à exclusão de dados (LGPD)
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Você pode apagar permanentemente sua conta e todas as consultas, checklists, etapas e conversas salvas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-bold text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Excluir minha conta e dados</span>
          </button>
        </div>

        {confirmDeleteOpen && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4">
            <div className="flex items-start gap-2.5 text-sm text-red-950">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
              <div>
                <p className="font-bold">Confirmar exclusão definitiva?</p>
                <p className="mt-1">
                  Esta ação remove todas as informações salvas no Lorito&apos;s-Social-INSS e não pode ser desfeita.
                </p>
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    disabled={deletingAccount}
                    onClick={() => void handleDeleteAccount()}
                    className="rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-60"
                  >
                    {deletingAccount ? 'Excluindo...' : 'Sim, excluir tudo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B2545]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
