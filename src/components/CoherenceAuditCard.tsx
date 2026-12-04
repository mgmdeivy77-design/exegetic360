import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {useFieldAudit} from '../context/AuditContext';
import {SermonProject} from '../types/sermon';

interface CoherenceAuditCardProps {
  sermon: SermonProject;
}

export function CoherenceAuditCard({sermon}: CoherenceAuditCardProps) {
  const {
    getCoherenceResult,
    getCoherenceError,
    isCoherenceLoading,
    runCoherenceAudit,
    clearCoherenceAudit,
  } = useFieldAudit();

  const result = getCoherenceResult(sermon.id);
  const error = getCoherenceError(sermon.id);
  const loading = isCoherenceLoading(sermon.id);

  const VerdictIcon =
    result?.overallVerdict === 'coherente'
      ? CheckCircle2
      : result?.overallVerdict === 'revisar_fidelidad'
        ? AlertTriangle
        : AlertCircle;

  const verdictColorClass =
    result?.overallVerdict === 'coherente'
      ? 'text-[var(--success)]'
      : result?.overallVerdict === 'revisar_fidelidad'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-[var(--accent)]';

  return (
    <section className="no-print rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Auditoría cruzada integral (Exégesis → Bosquejo → Sermón)
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Comprueba antes del domingo si tu Idea Homilética, puntos, introducción y conclusión derivan fielmente de los bloques de Martes, Idea Exegética de Miércoles y puente de Jueves.
          </p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => runCoherenceAudit(sermon)}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-xs font-semibold whitespace-nowrap shrink-0"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          {loading
            ? 'Analizando coherencia...'
            : result
              ? 'Re-auditar coherencia'
              : 'Auditar coherencia integral'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs">
          <div className="flex items-start gap-2 text-[var(--text-secondary)]">
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{error}</p>
          </div>
          <button
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => clearCoherenceAudit(sermon.id)}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <VerdictIcon className={`h-4 w-4 shrink-0 ${verdictColorClass}`} />
              <span className={`font-semibold ${verdictColorClass}`}>
                {result.scoreLabel}
              </span>
            </div>
            <button
              type="button"
              aria-label="Cerrar auditoría cruzada"
              onClick={() => clearCoherenceAudit(sermon.id)}
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {result.summary && (
            <p className="leading-relaxed text-[var(--text-primary)]">
              {result.summary}
            </p>
          )}

          {result.exegeticalAlignment && (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-1">
              <span className="font-semibold text-[var(--text-secondary)] block">
                Alineación Exégesis → Idea Homilética
              </span>
              <p className="leading-relaxed text-[var(--text-primary)]">
                {result.exegeticalAlignment}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.coveredBlocks.length > 0 && (
              <div className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)] block">
                  Vínculos sólidos
                </span>
                <ul className="space-y-1 text-[var(--text-secondary)]">
                  {result.coveredBlocks.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                      <span className="text-[var(--success)] font-bold shrink-0">+</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.gapsOrDrift.length > 0 && (
              <div className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)] block">
                  Vacíos o desvíos detectados
                </span>
                <ul className="space-y-1 text-[var(--text-secondary)]">
                  {result.gapsOrDrift.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                      <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">!</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {result.actionItems.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-[var(--border-hairline)]">
              <span className="font-semibold text-[var(--text-secondary)] block">
                Ajustes recomendados antes del domingo
              </span>
              <ul className="space-y-1 text-[var(--text-secondary)]">
                {result.actionItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                    <span className="text-[var(--accent)] font-bold shrink-0">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
