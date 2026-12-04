import {useState} from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Lock,
} from 'lucide-react';
import {
  getMaxUnlockedStage,
  getMissingStageRequirements,
  isStageComplete,
  STAGES,
} from '../data/methodology';
import {SermonProject, StageId} from '../types/sermon';

interface StageHeaderAndChecklistProps {
  sermon: SermonProject;
  stageId: StageId;
  onToggleTask: (code: string) => void;
  onToggleMilestone: (stageId: StageId) => void;
  onNavigateStage: (stageId: StageId) => void;
  children: React.ReactNode;
}

export function StageHeaderAndChecklist({
  sermon,
  stageId,
  onToggleTask,
  onToggleMilestone,
  onNavigateStage,
  children,
}: StageHeaderAndChecklistProps) {
  const [tasksExpanded, setTasksExpanded] = useState(true);
  const stage = STAGES.find((s) => s.id === stageId)!;
  const maxUnlockedStage = getMaxUnlockedStage(sermon);
  const isLocked = stageId > maxUnlockedStage;
  const completedCount = stage.tasks.filter((t) => sermon.completedTasks[t.code]).length;
  const milestoneReached = sermon.reachedMilestones[stageId];
  const isCurrentComplete = isStageComplete(sermon, stageId);
  const missing = getMissingStageRequirements(sermon, stageId);
  const activeStageLabel = STAGES[maxUnlockedStage].dayLabel;

  const missingHint = (() => {
    if (isLocked) {
      return `Etapa bloqueada para edición. Completa primero ${activeStageLabel} para habilitarla.`;
    }
    if (stageId >= 7 || isCurrentComplete) return null;
    const nextLabel = STAGES[stageId + 1].dayLabel;
    const taskWord =
      missing.remainingTasks === 1 ? 'tarea pendiente' : 'tareas pendientes';
    if (missing.remainingTasks > 0 && missing.missingMilestone) {
      return `Completa ${missing.remainingTasks} ${taskWord} y marca el ${stage.milestoneLabel} para avanzar a ${nextLabel}.`;
    }
    if (missing.remainingTasks > 0) {
      return `Completa ${missing.remainingTasks} ${taskWord} para avanzar a ${nextLabel}.`;
    }
    return `Marca el ${stage.milestoneLabel} para desbloquear ${nextLabel}.`;
  })();

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Read-only preview notice when inspecting a locked stage */}
      {isLocked && (
        <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)]">
              <Lock className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Vista de lectura — Etapa bloqueada para edición
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Puedes consultar de qué trata esta etapa y sus tareas. Para editarla, completa primero{' '}
                <span className="font-semibold text-[var(--text-primary)]">{activeStageLabel}</span>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateStage(maxUnlockedStage)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ir a {activeStageLabel}
          </button>
        </div>
      )}

      {/* Stage editorial heading */}
      <div className="border-b border-[var(--border-hairline)] pb-5 sm:pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-secondary)]">
            {stage.discipline}
          </span>
          <span aria-hidden="true">·</span>
          <span>{stage.disciplineQuestion}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            {completedCount}/{stage.tasks.length} tareas
          </span>
        </div>

        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] text-balance">
          {stage.fullTitle}
        </h1>
        <p className="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {stage.objective}
        </p>
      </div>

      {/* Coded Tasks Checklist (collapsible for mobile reading comfort) */}
      <section aria-labelledby={`tasks-heading-${stageId}`}>
        <div className="flex items-center justify-between gap-4 mb-3">
          <button
            type="button"
            onClick={() => setTasksExpanded((v) => !v)}
            className="inline-flex items-center gap-2 min-h-[40px] text-left group"
          >
            <h2
              id={`tasks-heading-${stageId}`}
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              Tareas de la etapa
            </h2>
            {tasksExpanded ? (
              <ChevronUp className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]" />
            )}
          </button>
          <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
            {isLocked
              ? `${stage.tasks.length} tareas (solo lectura)`
              : `${completedCount} de ${stage.tasks.length} completadas`}
          </span>
        </div>

        {tasksExpanded && (
          <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
            {stage.tasks.map((task) => {
              const checked = Boolean(sermon.completedTasks[task.code]);
              return (
                <label
                  key={task.code}
                  className={`flex items-start gap-3.5 px-4 py-3.5 min-h-[52px] transition-colors ${
                    isLocked
                      ? 'cursor-not-allowed opacity-85'
                      : 'cursor-pointer hover:bg-[var(--bg-subtle)]/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isLocked}
                    onChange={() => {
                      if (!isLocked) onToggleTask(task.code);
                    }}
                    className="mt-0.5 h-5 w-5 rounded border-[var(--border-strong)] accent-[var(--accent)] disabled:opacity-50"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)] shrink-0">
                        {task.code}.
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          checked
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                      {task.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </section>

      {/* Stage-specific workbench content (non-editable when stage is locked) */}
      <fieldset
        disabled={isLocked}
        aria-disabled={isLocked}
        className={`min-w-0 w-full border-0 p-0 m-0 space-y-8 ${
          isLocked ? 'opacity-55 pointer-events-none select-none' : ''
        }`}
      >
        {children}
      </fieldset>

      {/* Punto kilométrico milestone verification */}
      <section className="border border-[var(--border-hairline)] rounded-2xl bg-[var(--bg-subtle)] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              <span>Meta: {stage.milestoneLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {isLocked ? 'Bloqueado' : milestoneReached ? 'Alcanzado' : 'En progreso'}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] max-w-[70ch]">
              {stage.milestoneDescription}
            </p>
          </div>

          <button
            type="button"
            disabled={isLocked}
            aria-disabled={isLocked}
            onClick={() => {
              if (!isLocked) onToggleMilestone(stageId);
            }}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              isLocked
                ? 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-muted)] cursor-not-allowed opacity-70'
                : milestoneReached
                  ? 'bg-[var(--success)] text-white hover:opacity-90'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]'
            }`}
          >
            {isLocked ? <Lock className="h-4 w-4" /> : <Check className="h-4 w-4" />}
            {isLocked
              ? 'Etapa bloqueada'
              : milestoneReached
                ? 'Punto kilométrico completado'
                : 'Marcar punto kilométrico'}
          </button>
        </div>
      </section>

      {/* Previous / Next stage footer navigation */}
      <div className="border-t border-[var(--border-hairline)] pt-6 space-y-3">
        {missingHint && (
          <p className="text-xs text-[var(--text-muted)] text-right">
            {missingHint}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {stageId > 0 ? (
            <button
              type="button"
              onClick={() => onNavigateStage((stageId - 1) as StageId)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-xl bg-[var(--bg-surface)] transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" />
              {STAGES[stageId - 1].dayLabel}
            </button>
          ) : (
            <div />
          )}

          {stageId < 7 && (
            <button
              type="button"
              disabled={!isCurrentComplete || isLocked}
              aria-disabled={!isCurrentComplete || isLocked}
              onClick={() => {
                if (isCurrentComplete && !isLocked) {
                  onNavigateStage((stageId + 1) as StageId);
                }
              }}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                isCurrentComplete && !isLocked
                  ? 'text-[var(--accent-contrast)] bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
                  : 'text-[var(--text-muted)] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] cursor-not-allowed opacity-75'
              }`}
            >
              {(!isCurrentComplete || isLocked) && <Lock className="h-4 w-4" />}
              Siguiente: {STAGES[stageId + 1].dayLabel}
              {isCurrentComplete && !isLocked && <ChevronRight className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
