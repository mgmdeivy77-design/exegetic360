import {useState} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {useFieldAudit} from '../context/AuditContext';
import {SermonProject, StageId} from '../types/sermon';

interface FieldAuditConfig {
  sermon: SermonProject;
  stageId: StageId;
  fieldKey: string;
  fieldLabel: string;
  fieldGuidance?: string;
  fieldValue: string;
  allowApply?: boolean;
  extraContext?: string;
}

export function FieldAuditTrigger({
  sermon,
  stageId,
  fieldKey,
  fieldLabel,
  fieldGuidance,
  fieldValue,
  allowApply = true,
  extraContext,
}: FieldAuditConfig) {
  const {getResult, isLoading, runAudit} = useFieldAudit();
  const loading = isLoading(sermon.id, fieldKey);
  const existing = getResult(sermon.id, fieldKey);

  return (
    <button
      type="button"
      disabled={loading}
      onClick={() =>
        runAudit({
          sermon,
          stageId,
          fieldKey,
          fieldLabel,
          fieldGuidance,
          fieldValue,
          allowApply,
          extraContext,
        })
      }
      title={`Auditar "${fieldLabel}" con IA`}
      className="no-print inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
      ) : (
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
      )}
      <span>
        {loading ? 'Auditando...' : existing ? 'Re-auditar IA' : 'Auditar IA'}
      </span>
    </button>
  );
}

interface FieldAuditPanelProps {
  sermonId: string;
  fieldKey: string;
  onApplySuggestion?: (text: string) => void;
}

export function FieldAuditPanel({
  sermonId,
  fieldKey,
  onApplySuggestion,
}: FieldAuditPanelProps) {
  const {getResult, getError, isLoading, clearAudit} = useFieldAudit();
  const [applied, setApplied] = useState(false);

  const result = getResult(sermonId, fieldKey);
  const error = getError(sermonId, fieldKey);
  const loading = isLoading(sermonId, fieldKey);

  if (!result && !error) {
    return null;
  }

  if (error) {
    return (
      <div className="no-print mt-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs">
        <div className="flex items-start gap-2 text-[var(--text-secondary)] min-w-0">
          <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{error}</p>
        </div>
        <button
          type="button"
          aria-label="Cerrar aviso de auditoría"
          onClick={() => clearAudit(sermonId, fieldKey)}
          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  if (!result) return null;

  const VerdictIcon =
    result.verdict === 'aprobado'
      ? CheckCircle2
      : result.verdict === 'revisar_fidelidad'
        ? AlertTriangle
        : AlertCircle;

  const verdictColorClass =
    result.verdict === 'aprobado'
      ? 'text-[var(--success)]'
      : result.verdict === 'revisar_fidelidad'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-[var(--accent)]';

  return (
    <div
      className={`no-print mt-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5 text-xs transition-opacity ${
        loading ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <VerdictIcon className={`h-4 w-4 shrink-0 ${verdictColorClass}`} />
          <span className={`font-semibold ${verdictColorClass}`}>
            {result.scoreLabel}
          </span>
        </div>
        <button
          type="button"
          aria-label="Cerrar auditoría IA"
          onClick={() => clearAudit(sermonId, fieldKey)}
          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {result.summary && (
        <p className="leading-relaxed text-[var(--text-primary)]">
          {result.summary}
        </p>
      )}

      {result.strengths.length > 0 && (
        <div className="space-y-1">
          <p className="font-semibold text-[var(--text-secondary)]">Aciertos</p>
          <ul className="space-y-1 text-[var(--text-secondary)]">
            {result.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                <span className="text-[var(--success)] font-bold shrink-0">+</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.improvements.length > 0 && (
        <div className="space-y-1">
          <p className="font-semibold text-[var(--text-secondary)]">
            Sugerencias de mejora
          </p>
          <ul className="space-y-1 text-[var(--text-secondary)]">
            {result.improvements.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                <span className="text-[var(--accent)] font-bold shrink-0">→</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.suggestedRevision && (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[var(--text-secondary)]">
              Propuesta sugerida
            </span>
            {onApplySuggestion && (
              <button
                type="button"
                onClick={() => {
                  onApplySuggestion(result.suggestedRevision);
                  setApplied(true);
                  window.setTimeout(() => setApplied(false), 1800);
                }}
                className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] text-[11px] font-semibold transition-colors"
              >
                {applied ? (
                  <>
                    <Check className="h-3 w-3" />
                    Aplicado
                  </>
                ) : (
                  'Aplicar sugerencia'
                )}
              </button>
            )}
          </div>
          <p className="whitespace-pre-line leading-relaxed text-[var(--text-primary)]">
            {result.suggestedRevision}
          </p>
        </div>
      )}

      <p className="pt-1 border-t border-[var(--border-hairline)] text-[11px] text-[var(--text-muted)]">
        Revisión orientativa: contrasta siempre cada observación directamente con el texto bíblico.
      </p>
    </div>
  );
}
