import {useCallback, useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {SermonProject} from '../types/sermon';

interface PulpitModeProps {
  sermon: SermonProject;
  onExit: () => void;
}

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PulpitMode({sermon, onExit}: PulpitModeProps) {
  const [format, setFormat] = useState<'bosquejo' | 'manuscrito'>(
    sermon.sunday.pulpitNotesFormat,
  );
  const [fontScale, setFontScale] = useState<'md' | 'lg' | 'xl'>('lg');
  const [showPassage, setShowPassage] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const [wakeLockWanted, setWakeLockWanted] = useState(true);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSupported, setWakeLockSupported] = useState(true);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    setFormat(sermon.sunday.pulpitNotesFormat);
  }, [sermon.id, sermon.sunday.pulpitNotesFormat]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const acquireWakeLock = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      setWakeLockSupported(false);
      setWakeLockActive(false);
      return;
    }
    try {
      const nav = navigator as Navigator & {
        wakeLock: {request: (type: 'screen') => Promise<WakeLockSentinelLike>};
      };
      const sentinel = await nav.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
      setWakeLockSupported(true);
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current && !wakeLockRef.current.released) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // Ignore release errors
      }
    }
    wakeLockRef.current = null;
    setWakeLockActive(false);
  }, []);

  useEffect(() => {
    if (wakeLockWanted) {
      void acquireWakeLock();
    } else {
      void releaseWakeLock();
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && wakeLockWanted) {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      void releaseWakeLock();
    };
  }, [acquireWakeLock, releaseWakeLock, wakeLockWanted]);

  const targetMinutes =
    typeof sermon.sunday.targetDurationMinutes === 'number' &&
    sermon.sunday.targetDurationMinutes >= 10
      ? sermon.sunday.targetDurationMinutes
      : 35;
  const targetSeconds = targetMinutes * 60;
  const remainingSeconds = targetSeconds - elapsed;
  const progressPct = Math.min(100, Math.round((elapsed / targetSeconds) * 100));

  let paceLabel = `Meta ${targetMinutes}m`;
  let paceClass = 'text-[var(--text-muted)]';
  if (elapsed > 0) {
    if (remainingSeconds < 0) {
      const overMin = Math.ceil(Math.abs(remainingSeconds) / 60);
      paceLabel = `+${overMin}m`;
      paceClass = 'text-amber-600 dark:text-amber-400 font-semibold';
    } else if (remainingSeconds <= 300) {
      paceLabel = `${Math.max(1, Math.ceil(remainingSeconds / 60))}m`;
      paceClass = 'text-amber-600 dark:text-amber-400 font-semibold';
    } else {
      const remMin = Math.ceil(remainingSeconds / 60);
      paceLabel = `-${remMin}m`;
      paceClass = 'text-[var(--success)] font-medium';
    }
  }

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const hasIntro = Boolean(
    sermon.saturday.introductionHook || sermon.saturday.introductionNeedAndBridge,
  );
  const hasConclusion = Boolean(
    sermon.saturday.conclusionSummary || sermon.saturday.conclusionCall,
  );

  const bodySizeClass =
    fontScale === 'md'
      ? 'text-base leading-relaxed'
      : fontScale === 'lg'
        ? 'text-lg leading-relaxed'
        : 'text-xl leading-relaxed';

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[var(--bg-canvas)] pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-14">
      {/* Slim single-row Pulpit control bar (never blocks reading area) */}
      <div className="sticky top-12 md:top-14 z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[960px] px-3 sm:px-6 py-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-2 sm:px-0 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
                aria-label="Volver al taller"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Taller</span>
              </button>

              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[var(--bg-subtle)] shrink-0">
                <button
                  type="button"
                  onClick={() => setFormat('bosquejo')}
                  className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                    format === 'bosquejo'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Bosquejo
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('manuscrito')}
                  className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                    format === 'manuscrito'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Manuscrito
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Secondary options visible inline on lg+, tucked behind Ajustes on mobile/tablet */}
              <div className="hidden lg:flex items-center gap-2">
                {wakeLockSupported && (
                  <button
                    type="button"
                    onClick={() => setWakeLockWanted((w) => !w)}
                    title="Evita que la pantalla se apague durante el sermón"
                    className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-lg border whitespace-nowrap ${
                      wakeLockWanted && wakeLockActive
                        ? 'border-[var(--success)]/45 bg-emerald-500/10 text-[var(--success)]'
                        : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    <span>{wakeLockWanted && wakeLockActive ? 'Pantalla fija' : 'Pantalla'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowPassage((v) => !v)}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-lg border whitespace-nowrap ${
                    showPassage
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Pasaje</span>
                </button>

                <div className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] divide-x divide-[var(--border-hairline)] overflow-hidden">
                  {(['md', 'lg', 'xl'] as const).map((sz, i) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setFontScale(sz)}
                      className={`min-h-[36px] px-2.5 py-1 text-xs font-medium ${
                        fontScale === sz
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'text-[var(--text-muted)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {i === 0 ? 'A' : i === 1 ? 'A+' : 'A++'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact timer */}
              <div className="flex items-center gap-1.5 pl-1.5 sm:pl-2 border-l border-[var(--border-hairline)]">
                <div className="text-right leading-tight">
                  <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                    {formatClock(elapsed)}
                  </div>
                  <div className={`font-mono-tabular text-[10px] ${paceClass}`}>
                    {paceLabel}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={running ? 'Pausar cronómetro' : 'Iniciar cronómetro'}
                  onClick={() => setRunning((r) => !r)}
                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label="Reiniciar cronómetro"
                  onClick={() => {
                    setRunning(false);
                    setElapsed(0);
                  }}
                  className="hidden sm:inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                aria-expanded={controlsOpen}
                aria-label="Opciones de lectura"
                onClick={() => setControlsOpen((v) => !v)}
                className={`lg:hidden inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-medium shrink-0 ${
                  controlsOpen
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Expandable options tray on mobile/tablet (hidden by default so text stays unobstructed) */}
          {controlsOpen && (
            <div className="lg:hidden mt-2 pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
              {wakeLockSupported && (
                <button
                  type="button"
                  onClick={() => setWakeLockWanted((w) => !w)}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-lg border whitespace-nowrap ${
                    wakeLockWanted && wakeLockActive
                      ? 'border-[var(--success)]/45 bg-emerald-500/10 text-[var(--success)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>{wakeLockWanted && wakeLockActive ? 'Pantalla fija' : 'Mantener pantalla'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowPassage((v) => !v)}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-lg border whitespace-nowrap ${
                  showPassage
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Texto bíblico</span>
              </button>

              <div className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] divide-x divide-[var(--border-hairline)] overflow-hidden">
                {(['md', 'lg', 'xl'] as const).map((sz, i) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontScale(sz)}
                    className={`min-h-[36px] px-2.5 py-1 text-xs font-medium ${
                      fontScale === sz
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'text-[var(--text-muted)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    {i === 0 ? 'A' : i === 1 ? 'A+' : 'A++'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setElapsed(0);
                }}
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            </div>
          )}
        </div>

        {/* Hairline timer progress track */}
        <div className="h-[2px] w-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              remainingSeconds < 0
                ? 'bg-amber-500'
                : remainingSeconds <= 300 && elapsed > 0
                  ? 'bg-amber-400'
                  : 'bg-[var(--accent)]'
            }`}
            style={{width: `${progressPct}%`}}
          />
        </div>
      </div>

      {/* Main Pulpit Reading Canvas */}
      <div className="mx-auto max-w-[820px] px-5 sm:px-6 py-6 sm:py-9 space-y-8">
        {/* Non-sticky quick-jump strip inside document flow */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => jumpToSection('pulpit-top')}
            className="min-h-[34px] px-3 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
          >
            Idea central
          </button>
          {hasIntro && (
            <button
              type="button"
              onClick={() => jumpToSection('pulpit-intro')}
              className="min-h-[34px] px-3 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
            >
              Intro
            </button>
          )}
          {sermon.friday.points.map((pt, idx) => (
            <button
              key={pt.id}
              type="button"
              onClick={() => jumpToSection(`pulpit-point-${pt.id}`)}
              className="min-h-[34px] px-3 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
            >
              Punto {idx + 1}
            </button>
          ))}
          {hasConclusion && (
            <button
              type="button"
              onClick={() => jumpToSection('pulpit-conclusion')}
              className="min-h-[34px] px-3 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
            >
              Conclusión
            </button>
          )}
        </div>

        <div
          id="pulpit-top"
          className="scroll-mt-28 border-b border-[var(--border-hairline)] pb-6 space-y-2"
        >
          <div className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
            {sermon.passage} · {sermon.targetDate}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] text-balance">
            {sermon.title}
          </h1>
          {sermon.friday.homileticIdea && (
            <p className="pt-2 text-lg font-medium text-[var(--text-secondary)]">
              {sermon.friday.homileticIdea}
            </p>
          )}
        </div>

        {showPassage && (
          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-2">
            <h2 className="text-xs font-semibold text-[var(--text-muted)]">
              Lectura bíblica · {sermon.passage || 'Sin pasaje'}
            </h2>
            {sermon.passageText.trim() ? (
              <p className={`${bodySizeClass} text-[var(--text-primary)] whitespace-pre-line`}>
                {sermon.passageText}
              </p>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Aún no has pegado el texto bíblico de este pasaje en la etapa 1. Lunes.
              </p>
            )}
          </section>
        )}

        {/* Introducción */}
        {hasIntro && (
          <section id="pulpit-intro" className="scroll-mt-28 space-y-3">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
              Introducción
            </h2>
            {sermon.saturday.introductionHook && (
              <p className={`${bodySizeClass} text-[var(--text-primary)]`}>
                {sermon.saturday.introductionHook}
              </p>
            )}
            {sermon.saturday.introductionNeedAndBridge && (
              <p className={`${bodySizeClass} text-[var(--text-secondary)]`}>
                {sermon.saturday.introductionNeedAndBridge}
              </p>
            )}
          </section>
        )}

        {/* Puntos del sermón */}
        <div className="space-y-10">
          {sermon.friday.points.map((pt, idx) => (
            <section
              key={pt.id}
              id={`pulpit-point-${pt.id}`}
              className="scroll-mt-28 border-t border-[var(--border-hairline)] pt-8 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                  {pt.title || `Punto ${idx + 1}`}
                </h2>
                {pt.supportingVerses && (
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                    {pt.supportingVerses}
                  </span>
                )}
              </div>

              {pt.subpoints && (
                <p className="whitespace-pre-line text-base font-medium text-[var(--text-secondary)]">
                  {pt.subpoints}
                </p>
              )}

              {format === 'manuscrito' && pt.manuscriptBody && (
                <p className={`${bodySizeClass} whitespace-pre-line text-[var(--text-primary)]`}>
                  {pt.manuscriptBody}
                </p>
              )}

              {pt.illustration && (
                <div className="rounded-xl bg-[var(--bg-subtle)] px-4 py-3 text-base italic text-[var(--text-secondary)]">
                  Ilustración: {pt.illustration}
                </div>
              )}

              {pt.transition && (
                <p className="text-base font-medium text-[var(--accent)]">
                  → {pt.transition}
                </p>
              )}
            </section>
          ))}
        </div>

        {/* Conclusión */}
        {hasConclusion && (
          <section
            id="pulpit-conclusion"
            className="scroll-mt-28 border-t border-[var(--border-hairline)] pt-8 space-y-3"
          >
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
              Conclusión y llamado
            </h2>
            {sermon.saturday.conclusionSummary && (
              <p className={`${bodySizeClass} text-[var(--text-secondary)]`}>
                {sermon.saturday.conclusionSummary}
              </p>
            )}
            {sermon.saturday.conclusionCall && (
              <p className={`${bodySizeClass} font-semibold text-[var(--text-primary)]`}>
                {sermon.saturday.conclusionCall}
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
