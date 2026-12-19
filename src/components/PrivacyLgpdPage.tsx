import React from 'react';
import { ExternalLink, Globe, Lock, Mail, ShieldCheck } from 'lucide-react';
import { OFFICIAL_PORTALS } from '../data/benefitsCatalog';
import type { AppPage } from '../types';

interface PrivacyLgpdPageProps {
  onNavigate: (page: AppPage) => void;
  siteName?: string;
}

export const PrivacyLgpdPage: React.FC<PrivacyLgpdPageProps> = ({
  onNavigate,
  siteName = "Lorito's Benefício Negado",
}) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="themed-card rounded-2xl border p-6 sm:p-10">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-secondary)]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <span>Transparência e Conformidade LGPD</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)]">
          Segurança, Privacidade e Independência
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          A plataforma <strong>{siteName}</strong> foi construída com foco no acolhimento ao cidadão e no respeito integral à Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
        </p>

        <div className="mt-8 space-y-6">
          <section className="border-t border-[var(--border-subtle)] pt-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              1. O que nunca solicitamos
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li>Não exigimos número de CPF para consultas iniciais no verificador de benefícios.</li>
              <li>Nunca solicitamos senha da sua conta Gov.br ou credenciais do Meu INSS.</li>
              <li>Nunca pedimos dados bancários, número de cartão ou depósitos financeiros.</li>
              <li>Não exigimos envio de fotos de documentos médicos ou documentos pessoais.</li>
            </ul>
          </section>

          <section className="border-t border-[var(--border-subtle)] pt-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              2. Proteção especial a dados de saúde e deficiência
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Quando você escolhe salvar consultas, anotações ou conversas em sua conta opcional, esses registros ficam isolados por regras estritas de acesso vinculadas exclusivamente ao seu identificador autenticado. Administradores da plataforma não têm acesso de leitura às suas consultas, informações médicas, renda familiar ou checklists pessoais.
            </p>
          </section>

          <section className="border-t border-[var(--border-subtle)] pt-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              3. Direito de exclusão definitiva
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Você pode utilizar toda a plataforma de forma anônima sem criar conta. Se optar por entrar com Google para salvar seu progresso, poderá excluir sua conta e todos os dados armazenados a qualquer momento no Painel do Usuário.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('painel')}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-link)] hover:underline"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Ir para Meu Painel / Gerenciar meus dados</span>
            </button>
          </section>

          <section className="border-t border-[var(--border-subtle)] pt-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              4. Caráter independente e canais oficiais
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Esta plataforma não substitui os órgãos públicos e não garante a aprovação de benefícios. As solicitações, perícias, análises e decisões oficiais acontecem apenas nos canais governamentais abaixo:
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {OFFICIAL_PORTALS.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="themed-surface-alt flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold text-[var(--accent-link)] hover:border-[var(--accent-link)]"
                >
                  <span>{portal.name}</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inspecao-url')}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-link)] hover:underline"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>Abrir Inspetor de URL Oficial Gov.br</span>
            </button>
          </section>

          <section className="border-t border-[var(--border-subtle)] pt-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              5. Canal de contato
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Para dúvidas sobre o funcionamento da plataforma ou solicitações relacionadas à privacidade e LGPD, entre em contato pelo e-mail:{' '}
              <a
                href="mailto:mestre77.2057@gmail.com"
                className="inline-flex items-center gap-1 font-bold text-[var(--accent-link)] hover:underline"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>mestre77.2057@gmail.com</span>
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
