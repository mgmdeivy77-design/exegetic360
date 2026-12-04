import {useState} from 'react';
import {ChevronDown, ChevronUp, Clock} from 'lucide-react';
import {SermonProject} from '../types/sermon';
import {estimateSermonTiming} from '../utils/sermonTiming';

interface SermonTimingSummaryProps {
  sermon: SermonProject;
  onChangeTargetMinutes?: (minutes: number) => void;
  defaultExpanded?: boolean;
}

const TARGET_PRESETS = [25, 30, 35, 45, 50];

export function SermonTimingSummary({
  sermon,
  onChangeTargetMinutes,
  defaultExpanded = false,
}: SermonTimingSummaryProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const report = estimateSermonTiming(sermon);

  const toneClass =
    report.statusTone === 'ok'
      ? 'text-[var(--success)]'
      : report.statusTone === 'over'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-[var(--text-secondary)]';

  const barRatio =
    report.targetMinutes > 0
      ? Math.min(100, Math.round((report.totalMinutes / report.targetMinutes) * 100))
      : 0;

  return (
    <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 sm:px-5 py-4 space-y-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <Clock className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5 sm:mt-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                ~{report.totalMinutes} min estimados
              </span>
              <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                ({report.totalWords} palabras · meta {report.targetMinutes} min)
              </span>
              <span className={`text-xs font-semibold ${toneClass}`}>
                · {report.statusLabel}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full max-w-xs rounded-sm bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  report.statusTone === 'over'
                    ? 'bg-amber-500'
                    : report.statusTone === 'ok'
                      ? 'bg-[var(--success)]'
                      : 'bg-[var(--accent)]'
                }`}
                style={{width: `${barRatio}%`}}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onChangeTargetMinutes && (
            <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] p-1">
              <span className="px-2 text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                Meta:
              </span>
              {TARGET_PRESETS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => onChangeTargetMinutes(min)}
                  className={`min-h-[30px] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    report.targetMinutes === min
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
          >
            {expanded ? (
              <>
                Ocultar desglose
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Desglose por sección
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[var(--border-hairline)] pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {report.sections.map((sec) => (
            <div
              key={sec.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-xs"
            >
              <div className="min-w-0">
                <p className="font-medium text-[var(--text-primary)] truncate">
                  {sec.label}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] font-mono-tabular">
                  {sec.words} pal. {!sec.hasManuscript && sec.words > 0 ? '(solo bosquejo)' : ''}
                </p>
              </div>
              <span className="font-mono-tabular font-semibold text-[var(--accent)] shrink-0">
                ~{sec.minutes} min
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
