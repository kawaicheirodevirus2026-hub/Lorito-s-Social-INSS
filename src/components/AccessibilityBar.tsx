import React from 'react';
import {
  ShieldCheck,
  Eye,
  Type as TypeIcon,
  Lock,
  Palette,
  Globe,
} from 'lucide-react';
import type { AppPage, ThemePalette } from '../types';

export type FontScale = 'normal' | 'large' | 'xlarge';

interface AccessibilityBarProps {
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  themePalette: ThemePalette;
  onChangeThemePalette: (palette: ThemePalette) => void;
  onNavigate: (page: AppPage) => void;
  isAdmin: boolean;
}

export const AccessibilityBar: React.FC<AccessibilityBarProps> = ({
  fontScale,
  onChangeFontScale,
  highContrast,
  onToggleHighContrast,
  themePalette,
  onChangeThemePalette,
  onNavigate,
  isAdmin,
}) => {
  return (
    <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs text-[var(--text-secondary)] sm:px-6 lg:px-8">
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
                  className={`rounded px-2 py-0.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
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

          <div className="flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
            <span className="font-medium text-[var(--text-primary)]">Paleta:</span>
            <div className="inline-flex items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5">
              {(
                [
                  { id: 'classic', label: 'Clássico' },
                  { id: 'candy', label: 'Candy Pastel' },
                  { id: 'tron', label: 'TRON' },
                ] as { id: ThemePalette; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeThemePalette(item.id)}
                  className={`rounded px-2 py-0.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    themePalette === item.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleHighContrast}
            aria-pressed={highContrast}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
              highContrast
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{highContrast ? 'Contraste Alto' : 'Contraste'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('inspecao-url')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-link)] hover:underline whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspeção de URL Gov.br</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('privacidade')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-link)] hover:underline whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>Privacidade e LGPD</span>
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-link)] hover:underline whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Administração</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
