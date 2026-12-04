import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print border-b border-amber-500/30 bg-amber-500/10 px-4 sm:px-6 py-2 text-xs font-medium text-amber-800 dark:text-amber-200"
    >
      <div className="mx-auto max-w-[1440px] flex items-center gap-2">
        <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
        <span>Modo sin conexión — Tus sermones siguen guardándose localmente.</span>
      </div>
    </div>
  );
}
