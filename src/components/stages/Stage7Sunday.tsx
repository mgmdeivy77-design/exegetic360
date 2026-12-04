import {useEffect, useState} from 'react';
import {BookOpen, Minus, Pause, Play, Plus, RotateCcw} from 'lucide-react';
import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {SermonProject} from '../../types/sermon';

interface Stage7SundayProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
  onOpenPulpitMode: () => void;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

export function Stage7Sunday({
  sermon,
  onUpdate,
  onOpenPulpitMode,
}: Stage7SundayProps) {
  const {sunday} = sermon;
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const updateSunday = <K extends keyof SermonProject['sunday']>(
    key: K,
    value: SermonProject['sunday'][K],
  ) => {
    onUpdate((prev) => ({
      ...prev,
      sunday: {...prev.sunday, [key]: value},
    }));
  };

  return (
    <div className="space-y-8">
      {/* D1. Alistar notas para el púlpito */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              D1. Formato y vista de púlpito
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Elige cómo prefieres predicar hoy y abre la vista limpia sin distracciones para el púlpito.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => updateSunday('pulpitNotesFormat', 'bosquejo')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  sunday.pulpitNotesFormat === 'bosquejo'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Bosquejo amplio
              </button>
              <button
                type="button"
                onClick={() => updateSunday('pulpitNotesFormat', 'manuscrito')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  sunday.pulpitNotesFormat === 'manuscrito'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Manuscrito completo
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenPulpitMode}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--accent-contrast)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-4 w-4" />
              Abrir Modo Púlpito
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Duración objetivo en el púlpito:
          </span>
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
            {[25, 30, 35, 45, 50].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => updateSunday('targetDurationMinutes', mins)}
                className={`min-h-[34px] px-2.5 py-1 font-mono-tabular text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  (sunday.targetDurationMinutes || 35) === mins
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* D2. Ensayo en voz alta y cronómetro */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              D2. Ensayar para conseguir fluidez y naturalidad
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)] max-w-[55ch]">
              Repasa en voz alta las transiciones, la lectura del pasaje y la conclusión para predicar con libertad.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--text-muted)]">Ensayos:</span>
              <button
                type="button"
                aria-label="Disminuir ensayos"
                onClick={() => updateSunday('rehearsalCount', Math.max(0, sunday.rehearsalCount - 1))}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono-tabular text-base font-semibold w-7 text-center text-[var(--text-primary)]">
                {sunday.rehearsalCount}
              </span>
              <button
                type="button"
                aria-label="Aumentar ensayos"
                onClick={() => updateSunday('rehearsalCount', sunday.rehearsalCount + 1)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 sm:border-l border-[var(--border-hairline)] sm:pl-6">
              <span className="font-mono-tabular text-lg font-semibold text-[var(--text-primary)] w-16">
                {formatTimer(elapsedSeconds)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {timerRunning ? 'Pausar' : 'Ensayar'}
              </button>
              <button
                type="button"
                aria-label="Reiniciar cronómetro"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSeconds(0);
                }}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* D3. Orar el manuscrito */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-[var(--border-hairline)] pt-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              D3. Orar el manuscrito y carga pastoral
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={7}
              fieldKey="sunday.prayerAndPastoralBurden"
              fieldLabel="D3. Oración y carga pastoral"
              fieldGuidance="Verifica que la oración pastoral refleje humildad, dependencia del Espíritu y sintonía con la verdad central del pasaje predicado."
              fieldValue={sunday.prayerAndPastoralBurden}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Pide al Espíritu Santo que aplique primero la Palabra a tu propio corazón y prepare los corazones de la iglesia.
          </p>
          <textarea
            rows={5}
            value={sunday.prayerAndPastoralBurden}
            onChange={(e) => updateSunday('prayerAndPastoralBurden', e.target.value)}
            placeholder="Motivos de oración por tu propio espíritu y por los oyentes de este domingo..."
            className={`mt-2.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="sunday.prayerAndPastoralBurden"
            onApplySuggestion={(text) => updateSunday('prayerAndPastoralBurden', text)}
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              Notas posteriores a la predicación
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={7}
              fieldKey="sunday.postSermonReflection"
              fieldLabel="Notas posteriores a la predicación"
              fieldGuidance="Ofrece retroalimentación pastoral constructiva para seguir creciendo en claridad expositiva y comunicación fiel en próximos sermones."
              fieldValue={sunday.postSermonReflection}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Después del culto, anota brevemente qué conectó con claridad y qué ajustar para próximos mensajes.
          </p>
          <textarea
            rows={5}
            value={sunday.postSermonReflection}
            onChange={(e) => updateSunday('postSermonReflection', e.target.value)}
            placeholder="Reflexión pastoral post-sermón..."
            className={`mt-2.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="sunday.postSermonReflection"
            onApplySuggestion={(text) => updateSunday('postSermonReflection', text)}
          />
        </div>
      </section>
    </div>
  );
}
