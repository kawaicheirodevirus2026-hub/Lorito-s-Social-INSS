import React, { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { BENEFITS_CATALOG } from '../data/benefitsCatalog';
import type { BenefitCategory, CmsBenefitOverride } from '../types';

interface BenefitCatalogProps {
  selectedCategory: BenefitCategory | 'todos';
  onSelectCategory: (cat: BenefitCategory | 'todos') => void;
  onOpenBenefit: (slug: string) => void;
  cmsOverrides: CmsBenefitOverride[];
}

const CATEGORIES: { id: BenefitCategory | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos (12)' },
  { id: 'bpc', label: 'BPC/LOAS' },
  { id: 'incapacidade', label: 'Incapacidade' },
  { id: 'aposentadoria', label: 'Aposentadorias' },
  { id: 'familia', label: 'Família e Maternidade' },
  { id: 'inclusao', label: 'Inclusão e Outros' },
];

export const BenefitCatalog: React.FC<BenefitCatalogProps> = ({
  selectedCategory,
  onSelectCategory,
  onOpenBenefit,
  cmsOverrides,
}) => {
  const [search, setSearch] = useState('');

  const merged = BENEFITS_CATALOG.map((item) => {
    const override = cmsOverrides.find((o) => o.slug === item.slug);
    return {
      ...item,
      title: override?.title || item.title,
      summary: override?.summary || item.summary,
      statusNote: override?.statusNote || '',
    };
  });

  const filtered = merged.filter((item) => {
    const matchesCat =
      selectedCategory === 'todos' || item.category === selectedCategory;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.categoryLabel.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-[var(--accent-secondary)]">
          Guias completos por modalidade
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Catálogo de Benefícios Sociais e Previdenciários
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Consulte requisitos legais, quem pode solicitar, lista de documentos e orientações em caso de pedido negado.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="themed-surface-alt flex flex-wrap gap-1.5 rounded-xl border p-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                selectedCategory === cat.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar benefício..."
            aria-label="Buscar benefício"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="themed-card mt-10 rounded-2xl border p-10 text-center">
          <p className="font-display text-lg font-bold text-[var(--text-primary)]">
            Nenhum benefício encontrado com esse filtro
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              onSelectCategory('todos');
            }}
            className="mt-4 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-primary-text)]"
          >
            Mostrar todos os benefícios
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => onOpenBenefit(item.slug)}
              className="themed-card tron-ring-hover group flex flex-col justify-between rounded-2xl border p-6 text-left transition-colors"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--accent-link)]">
                  {item.categoryLabel}
                </p>
                <h2 className="mt-1.5 font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.summary}
                </p>
                {item.statusNote && (
                  <p className="mt-3 rounded-lg bg-[var(--accent-soft-bg)] px-3 py-2 text-xs font-medium text-[var(--accent-soft-text)]">
                    Atualização: {item.statusNote}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-sm font-semibold text-[var(--text-primary)]">
                <span>Ler guia completo</span>
                <ArrowRight className="h-4 w-4 text-[var(--accent-link)] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
