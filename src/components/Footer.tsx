import React from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { OFFICIAL_PORTALS } from '../data/benefitsCatalog';
import type { AppPage } from '../types';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  user: User | null;
  isAdmin: boolean;
  siteName?: string;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  user,
  isAdmin,
  siteName = 'Loritos Benefício Negado',
}) => {
  const userLabel = user?.displayName
    ? user.displayName.split(' ')[0]
    : user?.email
    ? user.email.split('@')[0]
    : 'Meu Painel';

  return (
    <footer
      className="border-t border-[var(--border-subtle)]"
      style={{
        backgroundColor: 'var(--bg-footer)',
        color: 'var(--text-footer)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Emblema_Lorito_s_Social_INSS_cd507ad9.png"
                alt={`Logo oficial ${siteName}`}
                className="h-14 w-14 shrink-0 rounded-full bg-white/95 object-contain p-0.5 shadow-sm"
              />
              <div>
                <p className="font-display text-xl font-bold text-white">
                  {siteName}
                </p>
                <p
                  className="text-xs font-medium"
                  style={{ color: 'var(--text-footer-muted)' }}
                >
                  Seu direito, nossa prioridade!
                </p>
              </div>
            </div>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--text-footer-muted)' }}
            >
              Orientação, acolhimento e cidadania. Plataforma independente para ajudar cidadãos brasileiros a compreenderem seus possíveis direitos sociais e previdenciários e organizarem seus documentos.
            </p>
            <p
              className="mt-4 text-xs leading-relaxed"
              style={{ color: 'var(--text-footer-muted)' }}
            >
              Aviso importante: Esta plataforma é independente, não pertence ao Governo Federal nem ao INSS e não realiza concessão de benefícios. A solicitação oficial e a decisão cabem exclusivamente aos órgãos públicos competentes.
            </p>
            <p className="mt-4 text-sm font-medium text-white">
              Contato:{' '}
              <a
                href="mailto:mestre77.2057@gmail.com"
                className="inline-flex items-center gap-1.5 underline hover:opacity-85"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>mestre77.2057@gmail.com</span>
              </a>
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Ferramentas da Plataforma
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('verificador')} className="hover:underline">
                  Verificador de Benefícios
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('beneficios')} className="hover:underline">
                  Catálogo de Benefícios
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('assistente')} className="hover:underline">
                  Lorito&apos;s Assistente Social
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('documentos')} className="hover:underline">
                  Organizador de Documentos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('negativa')} className="hover:underline">
                  Meu Benefício Foi Negado
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('inspecao-url')} className="hover:underline">
                  Inspeção de URL Gov.br
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('parceiros')} className="hover:underline">
                  Quadro Separado · Consignado
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('privacidade')} className="hover:underline">
                  Privacidade e LGPD
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Portais Oficiais (Gov.br)
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {OFFICIAL_PORTALS.map((portal) => (
                <li key={portal.url}>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:underline"
                  >
                    <span>{portal.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          role="alert"
          className="mt-10 flex flex-col items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-400/15 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 sm:items-center">
            <AlertTriangle
              className="mt-0.5 h-7 w-7 shrink-0 text-amber-300 sm:mt-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-display text-base font-black uppercase tracking-wide text-amber-300 sm:text-lg">
                ALERTA IMPORTANTE: NÃO CONFIE NO GOVERNO!
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-100 sm:text-sm">
                Confira sempre seus documentos, extratos do CNIS e decisões por conta própria — nunca aceite uma negativa sem verificar seus direitos.
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs sm:flex-row sm:items-center"
          style={{ color: 'var(--text-footer-muted)' }}
        >
          <div className="space-y-1">
            <p>{siteName} · Orientação gratuita ao cidadão · Adequado à LGPD</p>
            <p>Nunca solicitamos senha do Gov.br ou dados bancários.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
            >
              {isAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-white/80" aria-hidden="true" />
              )}
              <span>Admin</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('painel')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 font-semibold text-[#0B2545] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{userLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
