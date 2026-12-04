import {Check, Lock} from 'lucide-react';
import {getMaxUnlockedStage, STAGES} from '../data/methodology';
import {SermonProject, StageId} from '../types/sermon';

interface StageSidebarProps {
  sermon: SermonProject;
  activeStage: StageId;
  onSelectStage: (stageId: StageId) => void;
}

const SHORT_MOBILE_LABELS: Record<StageId, string> = {
  0: '0. Prep',
  1: '1. Lun',
  2: '2. Mar',
  3: '3. Mié',
  4: '4. Jue',
  5: '5. Vie',
  6: '6. Sáb',
  7: '7. Dom',
};

export function StageSidebar({
  sermon,
  activeStage,
  onSelectStage,
}: StageSidebarProps) {
  const totalTasks = STAGES.reduce((acc, s) => acc + s.tasks.length, 0);
  const completedCount = STAGES.reduce(
    (acc, s) => acc + s.tasks.filter((t) => sermon.completedTasks[t.code]).length,
    0,
  );
  const progressPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
  const maxUnlockedStage = getMaxUnlockedStage(sermon);

  return (
    <aside className="w-full lg:w-[252px] shrink-0">
      {/* Mobile / Tablet Horizontal Stage Scroller */}
      <div className="lg:hidden space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[var(--text-muted)]">
            Etapa semanal
          </span>
          <span className="font-mono-tabular text-xs font-medium text-[var(--text-primary)]">
            {completedCount}/{totalTasks} · {progressPct}%
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
          {STAGES.map((stage) => {
            const isActive = activeStage === stage.id;
            const isLocked = stage.id > maxUnlockedStage;
            const stageDone = stage.tasks.filter((t) => sermon.completedTasks[t.code]).length;
            const stageTotal = stage.tasks.length;
            const milestoneReached = sermon.reachedMilestones[stage.id];

            return (
              <button
                key={stage.id}
                type="button"
                title={
                  isLocked
                    ? `${stage.dayLabel} (bloqueada para edición — clic para ver descripción)`
                    : stage.dayLabel
                }
                onClick={() => onSelectStage(stage.id)}
                className={`min-h-[42px] px-3 py-1.5 rounded-xl border text-left transition-colors shrink-0 flex items-center gap-2 ${
                  isActive && isLocked
                    ? 'bg-[var(--bg-subtle)] border-[var(--accent)] text-[var(--text-primary)]'
                    : isActive
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)]'
                      : isLocked
                        ? 'bg-[var(--bg-subtle)]/50 border-[var(--border-hairline)] text-[var(--text-muted)] opacity-75 hover:opacity-100 hover:border-[var(--border-strong)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold whitespace-nowrap">
                    {SHORT_MOBILE_LABELS[stage.id]}
                  </div>
                  <div
                    className={`text-[11px] whitespace-nowrap ${
                      isActive && !isLocked ? 'opacity-85' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {stage.focusLabel}
                  </div>
                </div>
                <span
                  className={`font-mono-tabular text-[11px] shrink-0 ${
                    isActive && !isLocked ? 'opacity-90' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {stageDone}/{stageTotal}
                </span>
                {isLocked ? (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                ) : (
                  milestoneReached && (
                    <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                  )
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Vertical Rail (viewport-safe max height & scroll) */}
      <div className="hidden lg:block lg:sticky lg:top-[72px] lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pr-1 space-y-4">
        <div className="border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Progreso semanal
            </span>
            <span className="font-mono-tabular text-xs font-medium text-[var(--text-primary)]">
              {completedCount}/{totalTasks} · {progressPct}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-200"
              style={{width: `${progressPct}%`}}
            />
          </div>
        </div>

        <nav aria-label="Etapas del proceso semanal" className="space-y-1">
          {STAGES.map((stage) => {
            const isActive = activeStage === stage.id;
            const isLocked = stage.id > maxUnlockedStage;
            const stageDone = stage.tasks.filter((t) => sermon.completedTasks[t.code]).length;
            const stageTotal = stage.tasks.length;
            const milestoneReached = sermon.reachedMilestones[stage.id];

            return (
              <button
                key={stage.id}
                type="button"
                title={
                  isLocked
                    ? `${stage.dayLabel} (bloqueada para edición — clic para ver descripción)`
                    : stage.dayLabel
                }
                onClick={() => onSelectStage(stage.id)}
                className={`w-full text-left px-3 py-2 rounded-xl transition-colors flex items-center justify-between gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  isActive && isLocked
                    ? 'bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)]'
                    : isActive
                      ? 'bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] shadow-xs'
                      : isLocked
                        ? 'border border-transparent text-[var(--text-muted)] opacity-75 hover:opacity-100 hover:bg-[var(--bg-subtle)]/70'
                        : 'border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm truncate ${
                        isActive && !isLocked
                          ? 'font-semibold text-[var(--accent)]'
                          : isActive
                            ? 'font-semibold text-[var(--text-primary)]'
                            : 'font-medium'
                      }`}
                    >
                      {stage.dayLabel}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <span className="truncate">{stage.focusLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{stage.discipline}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                    {stageDone}/{stageTotal}
                  </span>
                  {isLocked ? (
                    <span
                      title="Bloqueada para edición · Clic para ver descripción"
                      className="inline-flex h-4 w-4 items-center justify-center text-[var(--text-muted)]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                    </span>
                  ) : (
                    milestoneReached && (
                      <span
                        title={`${stage.milestoneLabel} completado`}
                        className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--success)] text-white"
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)] space-y-1.5">
          <p className="font-semibold text-[var(--text-secondary)]">
            Tres disciplinas clásicas
          </p>
          <p>1. Exégesis (Lun–Mié): ¿Qué significaba originalmente?</p>
          <p>2. Hermenéutica (Jue): ¿Qué significa hoy?</p>
          <p>3. Homilética (Vie–Dom): ¿Cómo estructurarlo y predicarlo?</p>
        </div>
      </div>
    </aside>
  );
}
