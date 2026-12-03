import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-6 z-40 flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/90 px-4 py-2.5 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-sm md:max-w-sm"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-300" />
      <span>Modo sin conexión — Tus estudios siguen disponibles localmente.</span>
    </div>
  );
}
