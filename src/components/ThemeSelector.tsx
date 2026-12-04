import {useEffect, useRef, useState} from 'react';
import {Check, Palette} from 'lucide-react';
import {THEMES, ThemeId} from '../data/themes';

interface ThemeSelectorProps {
  activeTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  menuAlign?: 'right' | 'responsive';
}

export function ThemeSelector({
  activeTheme,
  onSelectTheme,
  menuAlign = 'right',
}: ThemeSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const current = THEMES.find((t) => t.id === activeTheme) ?? THEMES[0];

  const alignClasses =
    menuAlign === 'responsive'
      ? 'left-0 md:left-auto md:right-0'
      : 'right-0';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label="Cambiar tema visual"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 min-h-[40px] px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0"
      >
        <Palette className="h-3.5 w-3.5 text-[var(--accent)]" />
        <span>Tema: {current.name}</span>
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute ${alignClasses} mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 shadow-xl z-50 space-y-1`}
        >
          <p className="px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)]">
            Apariencia del taller
          </p>
          {THEMES.map((theme) => {
            const isSelected = theme.id === activeTheme;
            return (
              <button
                key={theme.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  onSelectTheme(theme.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-lg text-left transition-colors min-h-[44px] ${
                  isSelected
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="h-6 w-6 rounded-md border border-black/15 shrink-0 flex items-center justify-center"
                    style={{backgroundColor: theme.swatchCanvas}}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{backgroundColor: theme.swatchAccent}}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {theme.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {theme.description}
                    </div>
                  </div>
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 text-[var(--accent)] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
