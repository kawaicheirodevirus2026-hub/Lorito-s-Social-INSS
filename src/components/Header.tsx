import React, { useState } from 'react';
import { AlertCircle, Lock, Menu, ShieldCheck, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppPage, CmsNoticeItem } from '../types';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  user: User | null;
  isAdmin: boolean;
  topNotice?: CmsNoticeItem;
  siteName?: string;
}

const NAV_ITEMS: { page: AppPage; label: string }[] = [
  { page: 'verificador', label: 'Verificador' },
  { page: 'beneficios', label: 'Benefícios' },
  { page: 'assistente', label: 'Assistente' },
  { page: 'documentos', label: 'Documentos' },
  { page: 'negativa', label: 'Negativa' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  user,
  isAdmin,
  topNotice,
  siteName = "Lorito's Benefício Negado",
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const firstName = user?.displayName ? user.displayName.split(' ')[0] : 'Meu Painel';

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-header)' }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:gap-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent-link)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-link)]"
        >
          <img
            src="/assets/aistudio/Emblema_Lorito_s_Social_INSS_cd507ad9.png"
            alt={`Logo oficial ${siteName}`}
            className="h-10 w-10 shrink-0 rounded-full object-contain"
          />
          <span>{siteName}</span>
        </button>

        {topNotice && (
          <div className="hidden min-w-0 flex-1 items-start gap-1.5 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-2.5 py-1.5 text-[11px] leading-snug text-[var(--accent-soft-text)] lg:flex">
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-link)]"
              aria-hidden="true"
            />
            <p className="min-w-0">
              <span className="font-semibold">{topNotice.title}: </span>
              <span>{topNotice.body}</span>
            </p>
          </div>
        )}

        <nav
          aria-label="Navegação principal"
          className="hidden shrink-0 items-center gap-5 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.page ||
              (item.page === 'beneficios' && currentPage === 'beneficio-detalhe');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`relative py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-link)] ${
                  active
                    ? 'text-[var(--accent-link)] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[var(--accent-link)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0 md:hidden">
          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {topNotice && (
        <div className="border-t border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-4 py-1.5 text-[11px] leading-snug text-[var(--accent-soft-text)] lg:hidden">
          <div className="mx-auto flex max-w-7xl items-start gap-1.5">
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-link)]"
              aria-hidden="true"
            />
            <p>
              <span className="font-semibold">{topNotice.title}: </span>
              <span>{topNotice.body}</span>
            </p>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="min-h-[44px] rounded-lg px-3 py-2 text-left text-base font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
            >
              Página Inicial
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-left text-base font-semibold ${
                  currentPage === item.page
                    ? 'bg-[var(--accent-soft-bg)] text-[var(--accent-link)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('inspecao-url')}
              className="min-h-[44px] rounded-lg px-3 py-2 text-left text-base font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]"
            >
              Inspeção de URL Gov.br
            </button>
            <button
              type="button"
              onClick={() => handleNav('painel')}
              className="mt-2 min-h-[44px] rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-center text-base font-semibold text-[var(--accent-primary-text)]"
            >
              {user ? `Meu Painel (${firstName})` : 'Meu Painel / Entrar'}
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="mt-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-center text-sm font-semibold text-[var(--text-primary)]"
            >
              {isAdmin ? (
                <ShieldCheck className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
              )}
              <span>Painel Administrativo</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
