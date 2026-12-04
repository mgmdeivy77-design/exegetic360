import {AppView} from '../types/sermon';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onCreateNewSermon: () => void;
}

const NAV_ITEMS: {id: AppView; label: string}[] = [
  {id: 'series', label: 'Serie y perícopas'},
  {id: 'workspace', label: 'Taller semanal'},
  {id: 'document', label: 'Documento final'},
  {id: 'pulpit', label: 'Modo púlpito'},
];

export function Header({
  activeView,
  onChangeView,
  onCreateNewSermon,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-12 md:h-14 max-w-[1440px] items-center justify-between gap-3 md:gap-8 px-4 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('series')}
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm min-h-[40px] flex items-center"
        >
          <span className="sm:hidden">Exegética</span>
          <span className="hidden sm:inline">Exegética · Proceso Semanal</span>
        </button>

        {/* Zone 2: 4 clean single-line text navigation links (Desktop) */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 lg:gap-7 h-full text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative h-full inline-flex items-center whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm ${
                  isActive
                    ? 'text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCreateNewSermon}
            className="min-h-[36px] md:min-h-[40px] px-3.5 md:px-4 py-1.5 md:py-2 text-xs font-semibold text-[var(--accent-contrast)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent)]"
          >
            Nuevo sermón
          </button>
        </div>
      </div>
    </header>
  );
}
