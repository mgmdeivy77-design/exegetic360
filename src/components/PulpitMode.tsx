import {useEffect, useState} from 'react';
import {ArrowLeft, BookOpen, Pause, Play, RotateCcw} from 'lucide-react';
import {SermonProject} from '../types/sermon';

interface PulpitModeProps {
  sermon: SermonProject;
  onExit: () => void;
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
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setFormat(sermon.sunday.pulpitNotesFormat);
  }, [sermon.id, sermon.sunday.pulpitNotesFormat]);

  useEffect(() => {
    setFormat(sermon.sunday.pulpitNotesFormat);
  }, [sermon.id, sermon.sunday.pulpitNotesFormat]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const bodySizeClass =
    fontScale === 'md'
      ? 'text-base leading-relaxed'
      : fontScale === 'lg'
        ? 'text-lg leading-relaxed'
        : 'text-xl leading-relaxed';

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[var(--bg-canvas)] pb-24 md:pb-12">
      {/* Pulpit control bar */}
      <div className="sticky top-[56px] z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Volver al taller</span>
            </button>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => setFormat('bosquejo')}
                className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap ${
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
                className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap ${
                  format === 'manuscrito'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                Manuscrito
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowPassage((v) => !v)}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-xl border whitespace-nowrap ${
                showPassage
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Texto bíblico</span>
              <span className="sm:hidden">Pasaje</span>
            </button>

            <div className="inline-flex items-center rounded-xl border border-[var(--border-hairline)] divide-x divide-[var(--border-hairline)] overflow-hidden">
              {(['md', 'lg', 'xl'] as const).map((sz, i) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontScale(sz)}
                  className={`min-h-[40px] px-2.5 py-1 text-xs font-medium ${
                    fontScale === sz
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-muted)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {i === 0 ? 'A' : i === 1 ? 'A+' : 'A++'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 pl-2 border-l border-[var(--border-hairline)]">
              <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)] w-12">
                {formatClock(elapsed)}
              </span>
              <button
                type="button"
                aria-label={running ? 'Pausar cronómetro' : 'Iniciar cronómetro'}
                onClick={() => setRunning((r) => !r)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                aria-label="Reiniciar cronómetro"
                onClick={() => {
                  setRunning(false);
                  setElapsed(0);
                }}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Pulpit Reading Canvas */}
      <div className="mx-auto max-w-[820px] px-5 sm:px-6 py-8 sm:py-10 space-y-10">
        <div className="border-b border-[var(--border-hairline)] pb-6 space-y-2">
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
        {(sermon.saturday.introductionHook || sermon.saturday.introductionNeedAndBridge) && (
          <section className="space-y-3">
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
              className="border-t border-[var(--border-hairline)] pt-8 space-y-4"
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
        {(sermon.saturday.conclusionSummary || sermon.saturday.conclusionCall) && (
          <section className="border-t border-[var(--border-hairline)] pt-8 space-y-3">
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
