import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Eye,
  HelpCircle,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Megaphone,
  Palette,
  Plus,
  ShieldCheck,
  Trash2,
  Type as TypeIcon,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BENEFITS_CATALOG } from '../data/benefitsCatalog';
import {
  ADMIN_EMAIL,
  collection,
  db,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  handleFirestoreError,
  isUserAdmin,
  limit,
  makeSafeId,
  OperationType,
  query,
  serverTimestamp,
  setDoc,
  signInWithGoogle,
  signOutUser,
  updateDoc,
} from '../lib/firebase';
import type {
  AnalyticsEventRecord,
  CmsBenefitOverride,
  CmsFaqItem,
  CmsNoticeItem,
  FontScale,
  ThemePalette,
  UserProfileRecord,
} from '../types';

interface AdminPanelProps {
  user: User | null;
  isAdmin: boolean;
  onCmsUpdated: () => void;
  siteName: string;
  siteTagline: string;
  onSiteIdentityChange: (nextName: string, nextTagline: string) => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  themePalette: ThemePalette;
  onChangeThemePalette: (palette: ThemePalette) => void;
}

const PALETTE_OPTIONS: { id: ThemePalette; label: string; swatch: string }[] = [
  { id: 'classic', label: 'Clássico', swatch: '#0B2545' },
  { id: 'candy', label: 'Candy Pastel', swatch: '#FFD6E8' },
  { id: 'mint-sky', label: 'Mint & Sky', swatch: '#D9F8C4' },
  { id: 'peach-lavender', label: 'Peach & Lavanda', swatch: '#FFE5B4' },
  { id: 'tron', label: 'TRON', swatch: '#00D9FF' },
];

type AdminTab = 'stats' | 'benefits' | 'faqs' | 'notices' | 'users';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  user,
  isAdmin,
  onCmsUpdated,
  siteName,
  siteTagline,
  onSiteIdentityChange,
  fontScale,
  onChangeFontScale,
  highContrast,
  onToggleHighContrast,
  themePalette,
  onChangeThemePalette,
}) => {
  const [tab, setTab] = useState<AdminTab>('stats');
  const [loading, setLoading] = useState(false);

  const [events, setEvents] = useState<AnalyticsEventRecord[]>([]);
  const [benefitOverrides, setBenefitOverrides] = useState<CmsBenefitOverride[]>([]);
  const [faqs, setFaqs] = useState<CmsFaqItem[]>([]);
  const [notices, setNotices] = useState<CmsNoticeItem[]>([]);
  const [usersList, setUsersList] = useState<UserProfileRecord[]>([]);

  const [selectedBenefitSlug, setSelectedBenefitSlug] = useState(
    BENEFITS_CATALOG[0].slug,
  );
  const [benefitTitle, setBenefitTitle] = useState(BENEFITS_CATALOG[0].title);
  const [benefitSummary, setBenefitSummary] = useState(
    BENEFITS_CATALOG[0].summary,
  );
  const [benefitNote, setBenefitNote] = useState('');

  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqCategory, setFaqCategory] = useState('Geral');

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeSeverity, setNoticeSeverity] =
    useState<CmsNoticeItem['severity']>('info');

  const [siteNameDraft, setSiteNameDraft] = useState(siteName);
  const [siteTaglineDraft, setSiteTaglineDraft] = useState(siteTagline);
  const [savingSiteIdentity, setSavingSiteIdentity] = useState(false);

  const [feedback, setFeedback] = useState('');
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    setSiteNameDraft(siteName);
  }, [siteName]);

  useEffect(() => {
    setSiteTaglineDraft(siteTagline);
  }, [siteTagline]);

  const loadAdminData = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const [evtSnap, benSnap, faqSnap, notSnap, usrSnap] = await Promise.all([
        getDocs(query(collection(db, 'analyticsEvents'), limit(200))),
        getDocs(query(collection(db, 'cmsBenefits'), limit(50))),
        getDocs(query(collection(db, 'cmsFaqs'), limit(50))),
        getDocs(query(collection(db, 'cmsNotices'), limit(30))),
        getDocs(query(collection(db, 'users'), limit(100))),
      ]);

      setEvents(
        evtSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AnalyticsEventRecord, 'id'>),
        })),
      );
      setBenefitOverrides(
        benSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CmsBenefitOverride, 'id'>),
        })),
      );
      setFaqs(
        faqSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CmsFaqItem, 'id'>),
        })),
      );
      setNotices(
        notSnap.docs
          .filter((d) => d.id !== 'site_identity')
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CmsNoticeItem, 'id'>),
          })),
      );
      setUsersList(usrSnap.docs.map((d) => d.data() as UserProfileRecord));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'adminPanel');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const typedEmail = adminEmailInput.trim().toLowerCase();
    if (!typedEmail) {
      setAuthError('Informe o e-mail de administrador autorizado.');
      return;
    }
    if (typedEmail !== ADMIN_EMAIL.toLowerCase()) {
      setAuthError('Este e-mail não está autorizado para acesso administrativo.');
      return;
    }
    setSigningIn(true);
    try {
      const signedUser = await signInWithGoogle(typedEmail);
      if (!isUserAdmin(signedUser)) {
        setAuthError(
          'A conta Google selecionada não corresponde ao e-mail de administrador autorizado.',
        );
      } else {
        setAdminEmailInput('');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Não foi possível autenticar agora. Tente novamente.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const appearanceControls = (
    <div className="themed-surface-alt mt-5 rounded-xl border p-4 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-1.5">
          <TypeIcon className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
          <span className="font-medium text-[var(--text-primary)]">Letra:</span>
          <div className="inline-flex items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5">
            {(['normal', 'large', 'xlarge'] as FontScale[]).map((scale) => (
              <button
                key={scale}
                type="button"
                onClick={() => onChangeFontScale(scale)}
                className={`rounded px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                  fontScale === scale
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
                }`}
              >
                {scale === 'normal' ? 'Padrão' : scale === 'large' ? 'Grande' : 'Extra'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Palette className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
          <span className="font-medium text-[var(--text-primary)]">Paleta:</span>
          <div className="inline-flex flex-wrap items-center gap-0.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5">
            {PALETTE_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeThemePalette(item.id)}
                className={`inline-flex items-center gap-1.5 rounded px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                  themePalette === item.id
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: item.swatch }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleHighContrast}
          aria-pressed={highContrast}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
            highContrast
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]'
          }`}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{highContrast ? 'Contraste Alto' : 'Contraste'}</span>
        </button>
      </div>
    </div>
  );

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="themed-card rounded-2xl border p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-soft-bg)] text-[var(--accent-link)]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-center font-display text-2xl font-bold text-[var(--text-primary)]">
            Área Administrativa Protegida
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-[var(--text-secondary)]">
            Acesso restrito exclusivamente ao e-mail de administrador autorizado com verificação do Google. O restante da plataforma permanece livre para todos os visitantes.
          </p>

          {user && (
            <div className="themed-surface-alt mt-5 rounded-xl border p-4 text-center text-xs text-[var(--text-secondary)]">
              <p>
                Conta conectada atualmente:{' '}
                <strong className="text-[var(--text-primary)]">{user.email}</strong>
              </p>
              <p className="mt-1">
                Esta conta não possui permissão de administrador. Somente o e-mail autorizado pode acessar este painel.
              </p>
            </div>
          )}

          <form
            onSubmit={(e) => void handleAdminSignIn(e)}
            className="mx-auto mt-6 max-w-md space-y-4"
          >
            <div>
              <label
                htmlFor="admin-email-gate"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                E-mail de administrador
              </label>
              <input
                id="admin-email-gate"
                type="email"
                required
                autoComplete="email"
                value={adminEmailInput}
                onChange={(e) => {
                  setAdminEmailInput(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Digite seu e-mail autorizado"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
              />
            </div>

            {authError && (
              <p role="alert" className="text-center text-sm font-medium text-red-600">
                {authError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="submit"
                disabled={signingIn}
                className="tron-glow-accent inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>
                  {signingIn
                    ? 'Verificando...'
                    : user
                    ? 'Entrar como administrador (Google)'
                    : 'Verificar e entrar com Google'}
                </span>
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sair</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }

  const handleSelectBenefitToEdit = (slug: string) => {
    setSelectedBenefitSlug(slug);
    const override = benefitOverrides.find((b) => b.slug === slug);
    const base = BENEFITS_CATALOG.find((b) => b.slug === slug);
    setBenefitTitle(override?.title || base?.title || '');
    setBenefitSummary(override?.summary || base?.summary || '');
    setBenefitNote(override?.statusNote || '');
  };

  const handleSaveBenefitGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    const base = BENEFITS_CATALOG.find((b) => b.slug === selectedBenefitSlug);
    if (!base) return;
    const path = `cmsBenefits/${selectedBenefitSlug}`;
    const docRef = doc(db, 'cmsBenefits', selectedBenefitSlug);
    const payload = {
      title: benefitTitle.trim().slice(0, 160),
      summary: benefitSummary.trim().slice(0, 1500),
      statusNote: benefitNote.trim().slice(0, 800),
      officialUrl: base.officialLinks[0]?.url || 'https://www.gov.br/inss',
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    };
    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        await updateDoc(docRef, payload);
      } else {
        await setDoc(docRef, {
          slug: selectedBenefitSlug,
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setFeedback('Orientação do benefício atualizada com sucesso.');
      await loadAdminData();
      onCmsUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) return;
    const id = makeSafeId('faq');
    try {
      await setDoc(doc(db, 'cmsFaqs', id), {
        question: faqQuestion.trim().slice(0, 300),
        answer: faqAnswer.trim().slice(0, 2000),
        category: faqCategory.trim().slice(0, 80) || 'Geral',
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFaqQuestion('');
      setFaqAnswer('');
      setFeedback('Pergunta frequente publicada.');
      await loadAdminData();
      onCmsUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `cmsFaqs/${id}`);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'cmsFaqs', id));
      await loadAdminData();
      onCmsUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `cmsFaqs/${id}`);
    }
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeBody.trim()) return;
    const id = makeSafeId('aviso');
    try {
      await setDoc(doc(db, 'cmsNotices', id), {
        title: noticeTitle.trim().slice(0, 180),
        body: noticeBody.trim().slice(0, 2000),
        severity: noticeSeverity,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNoticeTitle('');
      setNoticeBody('');
      setFeedback('Aviso publicado na plataforma.');
      await loadAdminData();
      onCmsUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `cmsNotices/${id}`);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'cmsNotices', id));
      await loadAdminData();
      onCmsUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `cmsNotices/${id}`);
    }
  };

  const handleSaveSiteIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = siteNameDraft.trim().slice(0, 180);
    const cleanTagline =
      siteTaglineDraft.trim().slice(0, 300) ||
      'Orientação, acolhimento e cidadania';
    if (!cleanName) return;

    setSavingSiteIdentity(true);
    setFeedback('');
    const docRef = doc(db, 'cmsNotices', 'site_identity');
    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        await updateDoc(docRef, {
          title: cleanName,
          body: cleanTagline,
          severity: 'info',
          published: false,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          title: cleanName,
          body: cleanTagline,
          severity: 'info',
          published: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onSiteIdentityChange(cleanName, cleanTagline);
      setFeedback('Nome e subtítulo do site atualizados com sucesso.');
      onCmsUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'cmsNotices/site_identity');
    } finally {
      setSavingSiteIdentity(false);
    }
  };

  const handleToggleUserStatus = async (target: UserProfileRecord) => {
    const nextStatus =
      target.accountStatus === 'active' ? 'restricted' : 'active';
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        accountStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
    }
  };

  const eventCounts = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.eventType] = (acc[e.eventType] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="themed-card rounded-2xl border p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[var(--accent-link)]">
              Área Administrativa Protegida
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)]">
              Gestão Editorial e Estatísticas
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Administrador autenticado:{' '}
              <strong className="text-[var(--text-primary)]">{user.email}</strong>
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sair da conta</span>
            </button>
            <div className="flex max-w-md items-start gap-2 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-4 py-2.5 text-xs text-[var(--accent-soft-text)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
              <span>
                Conformidade LGPD: administradores gerenciam conteúdos públicos e contas básicas, sem acesso a consultas médicas, laudos ou documentos privados dos cidadãos.
              </span>
            </div>
          </div>
        </div>

        {appearanceControls}

        <form
          onSubmit={(e) => void handleSaveSiteIdentity(e)}
          className="themed-surface-alt mt-4 grid gap-3 rounded-xl border p-4 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="admin-site-name"
              className="block text-xs font-bold text-[var(--text-primary)]"
            >
              Nome do site (exibido no topo, rodapé e aba)
            </label>
            <input
              id="admin-site-name"
              type="text"
              required
              maxLength={180}
              value={siteNameDraft}
              onChange={(e) => setSiteNameDraft(e.target.value)}
              placeholder="Ex.: Loritos Benefício Negado"
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--text-primary)]"
            />
          </div>
          <div className="sm:col-span-5">
            <label
              htmlFor="admin-site-tagline"
              className="block text-xs font-bold text-[var(--text-primary)]"
            >
              Subtítulo / Slogan do site
            </label>
            <input
              id="admin-site-tagline"
              type="text"
              maxLength={300}
              value={siteTaglineDraft}
              onChange={(e) => setSiteTaglineDraft(e.target.value)}
              placeholder="Orientação, acolhimento e cidadania"
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingSiteIdentity}
              className="tron-glow-accent w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
            >
              {savingSiteIdentity ? 'Salvando...' : 'Salvar nome'}
            </button>
          </div>
        </form>

        <div className="themed-surface-alt mt-6 flex flex-wrap gap-1.5 rounded-xl border p-1.5">
          {[
            { id: 'stats' as const, label: 'Estatísticas', icon: BarChart3 },
            { id: 'benefits' as const, label: 'Benefícios (CMS)', icon: BookOpen },
            { id: 'faqs' as const, label: 'Perguntas Frequentes', icon: HelpCircle },
            { id: 'notices' as const, label: 'Avisos e Comunicados', icon: Megaphone },
            { id: 'users' as const, label: 'Usuários', icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setFeedback('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  tab === item.id
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <p className="mt-4 text-sm font-semibold text-[var(--accent-secondary)]">{feedback}</p>
        )}
      </div>

      {loading ? (
        <div className="mt-8 flex items-center gap-2 text-[var(--text-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>Carregando dados administrativos...</span>
        </div>
      ) : (
        <div className="mt-6">
          {tab === 'stats' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { key: 'verificador_concluido', label: 'Verificações concluídas' },
                { key: 'assistente_mensagem', label: 'Mensagens ao assistente' },
                { key: 'beneficio_visualizado', label: 'Guias visualizados' },
                { key: 'checklist_atualizado', label: 'Checklists salvos' },
                { key: 'negativa_analisada', label: 'Negativas analisadas' },
              ].map((stat) => (
                <div
                  key={stat.key}
                  className="themed-card rounded-2xl border p-5"
                >
                  <p className="text-xs font-semibold text-[var(--text-muted)]">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                    {eventCounts[stat.key] || 0}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'benefits' && (
            <form
              onSubmit={handleSaveBenefitGuide}
              className="themed-card space-y-4 rounded-2xl border p-6"
            >
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Atualizar orientação de benefício
              </h2>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)]">
                  Benefício
                </label>
                <select
                  value={selectedBenefitSlug}
                  onChange={(e) => handleSelectBenefitToEdit(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                >
                  {BENEFITS_CATALOG.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)]">
                  Título exibido
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={benefitTitle}
                  onChange={(e) => setBenefitTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)]">
                  Resumo informativo
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={1500}
                  value={benefitSummary}
                  onChange={(e) => setBenefitSummary(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)]">
                  Nota editorial de atualização (opcional)
                </label>
                <input
                  type="text"
                  maxLength={800}
                  value={benefitNote}
                  onChange={(e) => setBenefitNote(e.target.value)}
                  placeholder="Ex: Regras conferidas conforme portaria vigente no portal gov.br/inss"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <button
                type="submit"
                className="tron-glow-accent rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)]"
              >
                Salvar atualização no catálogo
              </button>
            </form>
          )}

          {tab === 'faqs' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddFaq}
                className="themed-card space-y-4 rounded-2xl border p-6 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Adicionar Pergunta Frequente
                </h2>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={faqCategory}
                  onChange={(e) => setFaqCategory(e.target.value)}
                  placeholder="Categoria (ex: BPC/LOAS)"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={faqQuestion}
                  onChange={(e) => setFaqQuestion(e.target.value)}
                  placeholder="Pergunta"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  value={faqAnswer}
                  onChange={(e) => setFaqAnswer(e.target.value)}
                  placeholder="Resposta clara em linguagem acessível"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-secondary)] px-5 py-2.5 text-sm font-bold text-[var(--accent-secondary-text)]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Publicar FAQ</span>
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {faqs.length === 0 ? (
                  <p className="themed-card rounded-2xl border p-6 text-sm text-[var(--text-secondary)]">
                    Nenhuma FAQ personalizada cadastrada ainda (as FAQs padrão da plataforma permanecem ativas na página inicial).
                  </p>
                ) : (
                  faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="themed-card flex items-start justify-between gap-3 rounded-2xl border p-5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[var(--accent-link)]">
                          {faq.category}
                        </p>
                        <p className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
                          {faq.question}
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                      </div>
                      <button
                        type="button"
                        aria-label="Excluir FAQ"
                        onClick={() => void handleDeleteFaq(faq.id)}
                        className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'notices' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddNotice}
                className="themed-card space-y-4 rounded-2xl border p-6 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Novo comunicado público
                </h2>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="Título do aviso"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <select
                  value={noticeSeverity}
                  onChange={(e) =>
                    setNoticeSeverity(
                      e.target.value as CmsNoticeItem['severity'],
                    )
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                >
                  <option value="info">Informativo</option>
                  <option value="alerta">Alerta</option>
                  <option value="importante">Importante</option>
                </select>
                <textarea
                  rows={3}
                  required
                  maxLength={2000}
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  placeholder="Texto do comunicado"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="tron-glow-accent inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-[var(--accent-primary-text)]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Publicar comunicado</span>
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {notices.length === 0 ? (
                  <p className="themed-card rounded-2xl border p-6 text-sm text-[var(--text-secondary)]">
                    Nenhum comunicado personalizado ativo no momento.
                  </p>
                ) : (
                  notices.map((notice) => (
                    <div
                      key={notice.id}
                      className="themed-card flex items-start justify-between gap-3 rounded-2xl border p-5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[var(--accent-link)]">
                          {notice.severity}
                        </p>
                        <p className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
                          {notice.title}
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">{notice.body}</p>
                      </div>
                      <button
                        type="button"
                        aria-label="Excluir comunicado"
                        onClick={() => void handleDeleteNotice(notice.id)}
                        className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="themed-card overflow-x-auto rounded-2xl border">
              <table className="w-full text-left text-sm">
                <thead className="themed-surface-alt border-b text-xs font-bold text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3">Nome</th>
                    <th className="px-5 py-3">E-mail</th>
                    <th className="px-5 py-3">Consentimento LGPD</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {usersList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-6 text-center text-[var(--text-muted)]">
                        Nenhum usuário cadastrado ainda.
                      </td>
                    </tr>
                  ) : (
                    usersList.map((u) => (
                      <tr key={u.uid} className="hover:bg-[var(--bg-surface-alt)]">
                        <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                          {u.displayName}
                        </td>
                        <td className="px-5 py-3 text-[var(--text-secondary)]">{u.email}</td>
                        <td className="px-5 py-3 text-[var(--text-secondary)]">
                          {u.lgpdConsent ? 'Confirmado' : 'Pendente'}
                        </td>
                        <td className="px-5 py-3 font-semibold text-[var(--text-primary)]">
                          {u.accountStatus === 'active' ? 'Ativa' : 'Restrita'}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleToggleUserStatus(u)}
                            className="text-xs font-bold text-[var(--accent-link)] hover:underline"
                          >
                            {u.accountStatus === 'active'
                              ? 'Restringir acesso'
                              : 'Reativar conta'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
