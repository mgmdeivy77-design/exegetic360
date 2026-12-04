import {useState} from 'react';
import {BookOpen, ChevronDown, ChevronUp, Compass} from 'lucide-react';
import {SermonProject} from '../types/sermon';

interface ExegeticalReferencePanelProps {
  sermon: SermonProject;
  defaultOpen?: boolean;
}

export function ExegeticalReferencePanel({
  sermon,
  defaultOpen = true,
}: ExegeticalReferencePanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState<'sintesis' | 'bloques' | 'pasaje'>('sintesis');

  const {tuesday, wednesday, thursday} = sermon;
  const hasAnyReference =
    Boolean(wednesday.exegeticalIdea.trim()) ||
    tuesday.blocks.some((b) => b.summary.trim().length > 0) ||
    thursday.points.length > 0 ||
    Boolean(sermon.passageText.trim());

  if (!hasAnyReference) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)]/75 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-[var(--bg-subtle)] transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Compass className="h-4 w-4 text-[var(--accent)] shrink-0" />
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[var(--text-primary)] block">
              Brújula exegética de la semana (Martes – Jueves)
            </span>
            {!open && wednesday.exegeticalIdea.trim() && (
              <span className="text-xs text-[var(--text-secondary)] truncate block">
                {wednesday.exegeticalIdea}
              </span>
            )}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] shrink-0">
          {open ? (
            <>
              Ocultar
              <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Ver referencia
              <ChevronDown className="h-4 w-4" />
            </>
          )}
        </span>
      </button>

      {open && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-4 sm:px-5 py-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('sintesis')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'sintesis'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              Idea y Puente (Miér–Jue)
            </button>
            <button
              type="button"
              onClick={() => setTab('bloques')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'bloques'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              Bloques y Léxico ({tuesday.blocks.filter((b) => b.summary.trim()).length})
            </button>
            <button
              type="button"
              onClick={() => setTab('pasaje')}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'pasaje'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Texto bíblico
            </button>
          </div>

          {tab === 'sintesis' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
                <span className="text-[11px] font-semibold text-[var(--accent)]">
                  Idea Exegética (Miércoles)
                </span>
                <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                  {wednesday.exegeticalIdea.trim() ||
                    'Aún no has redactado la Idea Exegética en la etapa 3. Miércoles.'}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2">
                <span className="text-[11px] font-semibold text-[var(--accent)]">
                  Puente hermenéutico (Jueves)
                </span>
                {thursday.points.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    Sin puntos hermenéuticos redactados todavía en Jueves.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                    {thursday.points.map((pt, idx) => (
                      <li key={pt.id} className="leading-relaxed">
                        <span className="font-mono-tabular font-semibold text-[var(--text-primary)] mr-1.5">
                          {idx + 1}.
                        </span>
                        {pt.appliedSummary.trim() || pt.exegeticalPoint.trim() || 'Sin resumen'}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === 'bloques' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2">
                <span className="text-[11px] font-semibold text-[var(--accent)]">
                  Bloques estructurales (Martes)
                </span>
                {tuesday.blocks.filter((b) => b.summary.trim() || b.verses.trim()).length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    Sin bloques estructurales definidos aún.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {tuesday.blocks.map((blk, idx) => (
                      <li key={blk.id} className="text-[var(--text-secondary)] leading-relaxed">
                        <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                          B{idx + 1} {blk.verses ? `(${blk.verses})` : ''}:
                        </span>{' '}
                        {blk.summary || blk.clause || 'Sin resumen'}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2">
                <span className="text-[11px] font-semibold text-[var(--accent)]">
                  Palabras clave (Miércoles)
                </span>
                {wednesday.keyWords.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    No has agregado estudios léxicos todavía.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {wednesday.keyWords.map((kw) => (
                      <li key={kw.id} className="text-[var(--text-secondary)] leading-relaxed">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {kw.term}
                        </span>
                        {kw.reference ? ` (${kw.reference})` : ''}:{' '}
                        {kw.didacticDescription || kw.contextualSense}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === 'pasaje' && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 max-h-60 overflow-y-auto">
              <div className="font-mono-tabular text-[11px] font-semibold text-[var(--accent)] mb-1.5">
                {sermon.passage || 'Pasaje'}
              </div>
              {sermon.passageText.trim() ? (
                <p className="text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
                  {sermon.passageText}
                </p>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Aún no has pegado el texto bíblico en la etapa 1. Lunes.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
