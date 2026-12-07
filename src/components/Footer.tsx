import React from 'react';
import { ExternalLink } from 'lucide-react';
import { OFFICIAL_PORTALS } from '../data/benefitsCatalog';
import type { AppPage } from '../types';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  isAdmin: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, isAdmin }) => {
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
            <p className="font-display text-xl font-bold text-white">
              Lorito&apos;s-Social-INSS
            </p>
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
                  Lorito Assistente Social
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
                <button type="button" onClick={() => onNavigate('privacidade')} className="hover:underline">
                  Privacidade e LGPD
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button type="button" onClick={() => onNavigate('admin')} className="underline">
                    Painel Administrativo
                  </button>
                </li>
              )}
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
          className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs sm:flex-row sm:items-center"
          style={{ color: 'var(--text-footer-muted)' }}
        >
          <p>Lorito&apos;s-Social-INSS · Orientação gratuita ao cidadão · Adequado à LGPD</p>
          <p>Nunca solicitamos senha do Gov.br ou dados bancários.</p>
        </div>
      </div>
    </footer>
  );
};
