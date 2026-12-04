import {BookOpen, CalendarDays, FileText, Layers} from 'lucide-react';
import {AppView} from '../types/sermon';

interface MobileBottomNavProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
}

const MOBILE_TABS: {
  id: AppView;
  label: string;
  Icon: React.ComponentType<{className?: string}>;
}[] = [
  {id: 'series', label: 'Series', Icon: Layers},
  {id: 'workspace', label: 'Taller', Icon: CalendarDays},
  {id: 'document', label: 'Documento', Icon: FileText},
  {id: 'pulpit', label: 'Púlpito', Icon: BookOpen},
];

export function MobileBottomNav({
  activeView,
  onChangeView,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegación móvil"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-14 items-center">
        {MOBILE_TABS.map(({id, label, Icon}) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeView(id)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] gap-0.5 transition-colors ${
                isActive
                  ? 'text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="text-[11px] leading-none tracking-tight">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
