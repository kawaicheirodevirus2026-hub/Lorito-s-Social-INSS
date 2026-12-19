import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  checkIsAdminRemote,
  collection,
  db,
  ensureUserProfile,
  getDocs,
  isUserAdmin,
  limit,
  query,
  trackAnalyticsEvent,
} from './lib/firebase';
import {
  BENEFITS_CATALOG,
  DEFAULT_FAQS,
  DEFAULT_NOTICES,
} from './data/benefitsCatalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { SmartVerifier } from './components/SmartVerifier';
import { BenefitCatalog } from './components/BenefitCatalog';
import { BenefitDetail } from './components/BenefitDetail';
import { AssistantChat } from './components/AssistantChat';
import { DocumentOrganizer } from './components/DocumentOrganizer';
import { DenialAnalyzer } from './components/DenialAnalyzer';
import { UrlInspector } from './components/UrlInspector';
import { PartnersBoard } from './components/PartnersBoard';
import { UserDashboard } from './components/UserDashboard';
import { AdminPanel } from './components/AdminPanel';
import { PrivacyLgpdPage } from './components/PrivacyLgpdPage';
import type {
  AppPage,
  BenefitCategory,
  CmsBenefitOverride,
  CmsFaqItem,
  CmsNoticeItem,
  FontScale,
  SavedChatSession,
  ThemePalette,
} from './types';

const THEME_STORAGE_KEY = 'loritos_theme_palette';
const DEFAULT_SITE_NAME = "Lorito's Benefício Negado";
const DEFAULT_SITE_TAGLINE = 'Orientação, acolhimento e cidadania';
const SITE_IDENTITY_DOC_ID = 'site_identity';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [user, setUser] = useState<User | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    BenefitCategory | 'todos'
  >('todos');
  const [selectedBenefitSlug, setSelectedBenefitSlug] = useState<string>(
    BENEFITS_CATALOG[0].slug,
  );
  const [checklistSlug, setChecklistSlug] = useState<string>(
    BENEFITS_CATALOG[0].slug,
  );
  const [assistantContext, setAssistantContext] = useState('');
  const [resumedSession, setResumedSession] =
    useState<SavedChatSession | null>(null);

  const [fontScale, setFontScale] = useState<FontScale>('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [themePalette, setThemePalette] = useState<ThemePalette>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (
      saved === 'candy' ||
      saved === 'tron' ||
      saved === 'mint-sky' ||
      saved === 'peach-lavender' ||
      saved === 'classic'
    ) {
      return saved;
    }
    return 'classic';
  });

  const [cmsBenefits, setCmsBenefits] = useState<CmsBenefitOverride[]>([]);
  const [cmsFaqs, setCmsFaqs] = useState<CmsFaqItem[]>(DEFAULT_FAQS);
  const [cmsNotices, setCmsNotices] =
    useState<CmsNoticeItem[]>(DEFAULT_NOTICES);
  const [siteName, setSiteName] = useState<string>(DEFAULT_SITE_NAME);
  const [siteTagline, setSiteTagline] = useState<string>(DEFAULT_SITE_TAGLINE);
  const [adminStatus, setAdminStatus] = useState(false);

  const loadPublicCms = useCallback(async () => {
    try {
      const [benSnap, faqSnap, notSnap] = await Promise.all([
        getDocs(query(collection(db, 'cmsBenefits'), limit(50))),
        getDocs(query(collection(db, 'cmsFaqs'), limit(50))),
        getDocs(query(collection(db, 'cmsNotices'), limit(30))),
      ]);

      setCmsBenefits(
        benSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CmsBenefitOverride, 'id'>),
        })),
      );

      const customFaqs = faqSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CmsFaqItem, 'id'>),
      }));
      setCmsFaqs(
        customFaqs.length > 0 ? [...customFaqs, ...DEFAULT_FAQS] : DEFAULT_FAQS,
      );

      const identityDoc = notSnap.docs.find((d) => d.id === SITE_IDENTITY_DOC_ID);
      if (identityDoc) {
        const data = identityDoc.data() as Partial<CmsNoticeItem>;
        if (typeof data.title === 'string' && data.title.trim()) {
          setSiteName(data.title.trim());
        }
        if (typeof data.body === 'string' && data.body.trim()) {
          setSiteTagline(data.body.trim());
        }
      }

      const customNotices = notSnap.docs
        .filter((d) => d.id !== SITE_IDENTITY_DOC_ID)
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CmsNoticeItem, 'id'>),
        }));
      setCmsNotices(
        customNotices.length > 0 ? customNotices : DEFAULT_NOTICES,
      );
    } catch {
      // Mantém dados padrão se offline ou sem permissão inicial
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAdminStatus(isUserAdmin(currentUser));
      if (currentUser && currentUser.emailVerified) {
        void ensureUserProfile(currentUser).catch(() => {});
        void checkIsAdminRemote(currentUser).then((verifiedAdmin) => {
          setAdminStatus(verifiedAdmin);
        });
      }
    });
    void loadPublicCms();
    return unsubscribe;
  }, [loadPublicCms]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove(
      'a11y-large',
      'a11y-xlarge',
      'a11y-high-contrast',
      'theme-candy',
      'theme-tron',
      'theme-mint-sky',
      'theme-peach-lavender',
    );
    if (fontScale === 'large') html.classList.add('a11y-large');
    if (fontScale === 'xlarge') html.classList.add('a11y-xlarge');
    if (highContrast) html.classList.add('a11y-high-contrast');
    if (themePalette === 'candy') html.classList.add('theme-candy');
    if (themePalette === 'tron') html.classList.add('theme-tron');
    if (themePalette === 'mint-sky') html.classList.add('theme-mint-sky');
    if (themePalette === 'peach-lavender') {
      html.classList.add('theme-peach-lavender');
    }
    localStorage.setItem(THEME_STORAGE_KEY, themePalette);
  }, [fontScale, highContrast, themePalette]);

  useEffect(() => {
    document.title = siteName;
  }, [siteName]);

  const navigate = (page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBenefit = (slug: string) => {
    setSelectedBenefitSlug(slug);
    navigate('beneficio-detalhe');
    void trackAnalyticsEvent('beneficio_visualizado', slug);
  };

  const openChecklistForBenefit = (slug: string) => {
    setChecklistSlug(slug);
    navigate('documentos');
  };

  const startAssistantWithContext = (contextText: string) => {
    setResumedSession(null);
    setAssistantContext(contextText);
    navigate('assistente');
  };

  const resumeSavedChat = (session: SavedChatSession) => {
    setAssistantContext('');
    setResumedSession(session);
    navigate('assistente');
  };

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <Header
          currentPage={currentPage}
          onNavigate={navigate}
          user={user}
          isAdmin={adminStatus}
          topNotice={cmsNotices.find((n) => n.published)}
          siteName={siteName}
        />

        <main className="flex-1">
          {currentPage === 'home' && (
            <HomePage
              onNavigate={navigate}
              onSelectCategory={setSelectedCategory}
              onOpenBenefit={openBenefit}
              faqs={cmsFaqs}
              notices={cmsNotices}
              siteName={siteName}
              siteTagline={siteTagline}
            />
          )}

          {currentPage === 'verificador' && (
            <SmartVerifier
              user={user}
              onNavigate={navigate}
              onOpenBenefit={openBenefit}
              onOpenChecklistForBenefit={openChecklistForBenefit}
              onStartAssistantWithContext={startAssistantWithContext}
            />
          )}

          {currentPage === 'beneficios' && (
            <BenefitCatalog
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onOpenBenefit={openBenefit}
              cmsOverrides={cmsBenefits}
            />
          )}

          {currentPage === 'beneficio-detalhe' && (
            <BenefitDetail
              slug={selectedBenefitSlug}
              cmsOverrides={cmsBenefits}
              onBack={() => navigate('beneficios')}
              onOpenChecklist={openChecklistForBenefit}
              onStartAssistant={startAssistantWithContext}
              onNavigate={navigate}
            />
          )}

          {currentPage === 'assistente' && (
            <AssistantChat
              user={user}
              initialContext={assistantContext}
              resumedSession={resumedSession}
              onClearResumed={() => setResumedSession(null)}
            />
          )}

          {currentPage === 'documentos' && (
            <DocumentOrganizer
              user={user}
              selectedSlug={checklistSlug}
              onSelectSlug={setChecklistSlug}
            />
          )}

          {currentPage === 'negativa' && (
            <DenialAnalyzer
              user={user}
              onStartAssistantWithContext={startAssistantWithContext}
            />
          )}

          {currentPage === 'inspecao-url' && <UrlInspector />}

          {currentPage === 'parceiros' && <PartnersBoard />}

          {currentPage === 'painel' && (
            <UserDashboard
              user={user}
              isAdmin={adminStatus}
              onNavigate={navigate}
              onOpenBenefit={openBenefit}
              onOpenChecklist={openChecklistForBenefit}
              onResumeChat={resumeSavedChat}
            />
          )}

          {currentPage === 'admin' && (
            <AdminPanel
              user={user}
              isAdmin={adminStatus}
              onCmsUpdated={() => void loadPublicCms()}
              siteName={siteName}
              siteTagline={siteTagline}
              onSiteIdentityChange={(nextName, nextTagline) => {
                setSiteName(nextName);
                setSiteTagline(nextTagline);
              }}
              fontScale={fontScale}
              onChangeFontScale={setFontScale}
              highContrast={highContrast}
              onToggleHighContrast={() => setHighContrast((prev) => !prev)}
              themePalette={themePalette}
              onChangeThemePalette={setThemePalette}
            />
          )}

          {currentPage === 'privacidade' && (
            <PrivacyLgpdPage onNavigate={navigate} siteName={siteName} />
          )}
        </main>

        <Footer
          onNavigate={navigate}
          user={user}
          isAdmin={adminStatus}
          siteName={siteName}
        />
      </div>
    </ErrorBoundary>
  );
}
