import {useEffect, useState} from 'react';
import {ChevronDown, ChevronUp, Trash2, X} from 'lucide-react';
import {DocumentView} from './components/DocumentView';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Header} from './components/Header';
import {MobileBottomNav} from './components/MobileBottomNav';
import {OfflineBanner} from './components/OfflineBanner';
import {PWAInstallButton} from './components/PWAInstallButton';
import {PulpitMode} from './components/PulpitMode';
import {SeriesView} from './components/SeriesView';
import {StageHeaderAndChecklist} from './components/StageHeaderAndChecklist';
import {StageSidebar} from './components/StageSidebar';
import {ThemeSelector} from './components/ThemeSelector';
import {AuditProvider} from './context/AuditContext';
import {Stage0Prep} from './components/stages/Stage0Prep';
import {Stage1Monday} from './components/stages/Stage1Monday';
import {Stage2Tuesday} from './components/stages/Stage2Tuesday';
import {Stage3Wednesday} from './components/stages/Stage3Wednesday';
import {Stage4Thursday} from './components/stages/Stage4Thursday';
import {Stage5Friday} from './components/stages/Stage5Friday';
import {Stage6Saturday} from './components/stages/Stage6Saturday';
import {Stage7Sunday} from './components/stages/Stage7Sunday';
import {
  createEmptySermon,
  getMaxUnlockedStage,
  INITIAL_SAMPLE_SERMON,
  normalizeSermon,
  STAGES,
} from './data/methodology';
import {THEMES, ThemeId} from './data/themes';
import {AppView, SeriesPericope, SermonProject, StageId} from './types/sermon';

const STORAGE_KEY_SERMONS = 'exegetica_proceso_semanal_sermons_v1';
const STORAGE_KEY_ACTIVE = 'exegetica_proceso_semanal_active_id_v1';
const STORAGE_KEY_THEME = 'exegetica_proceso_semanal_visual_theme_v1';

function loadInitialSermons(): SermonProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SERMONS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => normalizeSermon(item));
      }
    }
  } catch {
    // Fallback to initial sample
  }
  return [INITIAL_SAMPLE_SERMON];
}

function loadInitialTheme(): ThemeId {
  const saved = localStorage.getItem(STORAGE_KEY_THEME) as ThemeId | null;
  if (saved && THEMES.some((t) => t.id === saved)) {
    return saved;
  }
  return 'papel';
}

interface AppContentProps {
  sermons: SermonProject[];
  setSermons: React.Dispatch<React.SetStateAction<SermonProject[]>>;
}

function AppContent({sermons, setSermons}: AppContentProps) {
  const [activeSermonId, setActiveSermonId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_ACTIVE);
    if (saved && sermons.some((s) => s.id === saved)) return saved;
    return sermons[0]?.id ?? '';
  });
  const [activeStage, setActiveStage] = useState<StageId>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_ACTIVE);
    const initial = sermons.find((s) => s.id === saved) ?? sermons[0];
    return initial ? getMaxUnlockedStage(initial) : 0;
  });
  const [activeView, setActiveView] = useState<AppView>('series');
  const [activeTheme, setActiveTheme] = useState<ThemeId>(loadInitialTheme);
  const [mobileMetaOpen, setMobileMetaOpen] = useState(false);
  const [confirmDeleteWorkspace, setConfirmDeleteWorkspace] = useState(false);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    title: '',
    passage: '',
    biblicalBook: '',
    seriesName: '',
    targetDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    const themeDef = THEMES.find((t) => t.id === activeTheme) ?? THEMES[0];
    document.documentElement.setAttribute('data-theme', themeDef.id);
    document.documentElement.classList.toggle('dark', themeDef.isDark);
    localStorage.setItem(STORAGE_KEY_THEME, themeDef.id);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', themeDef.metaThemeColor);
    }
  }, [activeTheme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ACTIVE, activeSermonId);
  }, [activeSermonId]);

  useEffect(() => {
    if (!isNewModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsNewModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isNewModalOpen]);

  const activeSermon =
    sermons.find((s) => s.id === activeSermonId) ?? sermons[0] ?? null;
  const maxUnlockedStage: StageId = activeSermon
    ? getMaxUnlockedStage(activeSermon)
    : 0;

  const handleSelectStage = (targetStage: StageId) => {
    setActiveStage(targetStage);
  };

  const selectSermonAndSyncStage = (targetId: string, openWorkspace = false) => {
    const target = sermons.find((s) => s.id === targetId);
    setActiveSermonId(targetId);
    setMobileMetaOpen(false);
    setConfirmDeleteWorkspace(false);
    if (target) {
      setActiveStage(getMaxUnlockedStage(target));
    }
    if (openWorkspace) {
      setActiveView('workspace');
    }
  };

  const updateActiveSermon = (updater: (prev: SermonProject) => SermonProject) => {
    if (!activeSermon) return;
    setSermons((prevList) =>
      prevList.map((item) => {
        if (item.id !== activeSermon.id) return item;
        return {
          ...updater(item),
          updatedAt: new Date().toISOString(),
        };
      }),
    );
  };

  const handleToggleTask = (code: string) => {
    if (!activeSermon) return;
    const ownerStage = STAGES.find((s) => s.tasks.some((t) => t.code === code));
    if (ownerStage && ownerStage.id > maxUnlockedStage) return;
    updateActiveSermon((prev) => ({
      ...prev,
      completedTasks: {
        ...prev.completedTasks,
        [code]: !prev.completedTasks[code],
      },
    }));
  };

  const handleToggleMilestone = (stageId: StageId) => {
    if (!activeSermon || stageId > maxUnlockedStage) return;
    updateActiveSermon((prev) => ({
      ...prev,
      reachedMilestones: {
        ...prev.reachedMilestones,
        [stageId]: !prev.reachedMilestones[stageId],
      },
    }));
  };

  const handleCreateSermonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createEmptySermon({
      title: newForm.title.trim() || 'Nuevo sermón expositivo',
      passage: newForm.passage.trim(),
      biblicalBook: newForm.biblicalBook.trim(),
      seriesName: newForm.seriesName.trim() || 'Serie expositiva',
      targetDate: newForm.targetDate,
    });
    setSermons((prev) => [created, ...prev]);
    setActiveSermonId(created.id);
    setActiveStage(0);
    setConfirmDeleteWorkspace(false);
    setActiveView('workspace');
    setIsNewModalOpen(false);
    setNewForm({
      title: '',
      passage: '',
      biblicalBook: '',
      seriesName: '',
      targetDate: new Date().toISOString().slice(0, 10),
    });
  };

  const handleCreateSermonFromPericope = (pericope: SeriesPericope) => {
    if (!activeSermon) return;
    if (pericope.linkedSermonId) {
      const linked = sermons.find((s) => s.id === pericope.linkedSermonId);
      if (linked) {
        setActiveSermonId(linked.id);
        setActiveStage(getMaxUnlockedStage(linked));
        setActiveView('workspace');
        return;
      }
    }

    const created = createEmptySermon({
      title: pericope.title || pericope.passage || 'Sermón de la serie',
      passage: pericope.passage,
      biblicalBook: activeSermon.biblicalBook,
      seriesName: activeSermon.seriesName,
      targetDate: pericope.targetDate || activeSermon.targetDate,
      prep: {
        ...activeSermon.prep,
      },
      completedTasks: {
        P1: activeSermon.completedTasks.P1 ?? false,
        P2: activeSermon.completedTasks.P2 ?? false,
        P3: activeSermon.completedTasks.P3 ?? false,
        P4: activeSermon.completedTasks.P4 ?? false,
        P5: activeSermon.completedTasks.P5 ?? false,
        P6: activeSermon.completedTasks.P6 ?? false,
      },
      reachedMilestones: {
        ...createEmptySermon().reachedMilestones,
        0: activeSermon.reachedMilestones[0],
      },
    });

    setSermons((prev) => [
      created,
      ...prev.map((s) => {
        if (s.id !== activeSermon.id) return s;
        return {
          ...s,
          updatedAt: new Date().toISOString(),
          prep: {
            ...s.prep,
            pericopes: s.prep.pericopes.map((p) =>
              p.id === pericope.id ? {...p, linkedSermonId: created.id} : p,
            ),
          },
        };
      }),
    ]);
    setActiveSermonId(created.id);
    setActiveStage(getMaxUnlockedStage(created));
    setActiveView('workspace');
  };

  const handleDuplicateSermon = (id: string) => {
    const source = sermons.find((s) => s.id === id);
    if (!source) return;
    const copy: SermonProject = {
      ...source,
      id: `sermon-${Date.now()}`,
      title: `${source.title} (Copia)`,
      updatedAt: new Date().toISOString(),
    };
    setSermons((prev) => [copy, ...prev]);
    setActiveSermonId(copy.id);
    setActiveStage(getMaxUnlockedStage(copy));
  };

  const handleDeleteSermon = (id: string) => {
    setConfirmDeleteWorkspace(false);
    setMobileMetaOpen(false);
    setSermons((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        setActiveSermonId('');
        setActiveStage(0);
      } else if (activeSermonId === id || !remaining.some((s) => s.id === activeSermonId)) {
        setActiveSermonId(remaining[0].id);
        setActiveStage(getMaxUnlockedStage(remaining[0]));
      }
      return remaining;
    });
  };

  const handleRestoreSampleSermon = () => {
    const sample = normalizeSermon({
      ...INITIAL_SAMPLE_SERMON,
      id: sermons.some((s) => s.id === INITIAL_SAMPLE_SERMON.id)
        ? `sample-${Date.now()}`
        : INITIAL_SAMPLE_SERMON.id,
      updatedAt: new Date().toISOString(),
    });
    setSermons((prev) => [sample, ...prev]);
    setActiveSermonId(sample.id);
    setActiveStage(getMaxUnlockedStage(sample));
  };

  const handleImportSermons = (imported: SermonProject[]) => {
    setSermons((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const normalized = imported
        .filter((s) => !existingIds.has(s.id))
        .map((item) => normalizeSermon(item));
      if (normalized.length > 0 && !activeSermonId) {
        setActiveSermonId(normalized[0].id);
        setActiveStage(getMaxUnlockedStage(normalized[0]));
      }
      return [...normalized, ...prev];
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-150">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onCreateNewSermon={() => setIsNewModalOpen(true)}
      />

      {/* Offline Connectivity Indicator (in-flow so it never overlaps buttons) */}
      <OfflineBanner />

      {activeView !== 'series' && !activeSermon && (
        <div className="mx-auto w-full max-w-[760px] flex-1 px-4 sm:px-6 py-12 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12">
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 sm:p-12 text-center space-y-4">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                No hay ningún sermón seleccionado
              </h1>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                Crea un nuevo sermón semanal para comenzar tu estudio o carga el ejemplo de Filipenses 2:1-11.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsNewModalOpen(true)}
                className="min-h-[44px] px-5 py-2 text-xs font-semibold rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                Crear nuevo sermón
              </button>
              <button
                type="button"
                onClick={handleRestoreSampleSermon}
                className="min-h-[44px] px-4 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
              >
                Cargar ejemplo (Filipenses 2)
              </button>
            </div>
          </div>
        </div>
      )}

      {activeView === 'pulpit' && activeSermon && (
        <PulpitMode
          sermon={activeSermon}
          onExit={() => setActiveView('workspace')}
        />
      )}

      {activeView === 'series' && (
        <SeriesView
          sermons={sermons}
          activeSermonId={activeSermon?.id ?? ''}
          activeTheme={activeTheme}
          onSelectTheme={setActiveTheme}
          onSelectSermon={(id) => selectSermonAndSyncStage(id, true)}
          onDuplicateSermon={handleDuplicateSermon}
          onDeleteSermon={handleDeleteSermon}
          onImportSermons={handleImportSermons}
          onRestoreSampleSermon={handleRestoreSampleSermon}
          onCreateNewSermon={() => setIsNewModalOpen(true)}
        />
      )}

      {activeView === 'document' && activeSermon && (
        <DocumentView sermon={activeSermon} />
      )}

      {activeView === 'workspace' && activeSermon && (
        <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12 space-y-5 sm:space-y-6">
          {/* Workspace Context & Controls Bar */}
          <div className="border-b border-[var(--border-hairline)] pb-4 space-y-3">
            {/* Compact top utility row on mobile + theme/PWA/delete controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMetaOpen((v) => !v)}
                className="lg:hidden inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left max-w-full min-w-0 flex-1"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-mono-tabular text-[11px] font-semibold text-[var(--accent)] truncate">
                    {activeSermon.passage || 'Sin pasaje'} · {activeSermon.targetDate}
                  </div>
                  <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {activeSermon.title}
                  </div>
                </div>
                {mobileMetaOpen ? (
                  <ChevronUp className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                )}
              </button>

              <div className="hidden lg:block text-xs font-medium text-[var(--text-muted)]">
                Mesa de estudio semanal
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 ml-auto shrink-0">
                <PWAInstallButton />
                <ThemeSelector
                  activeTheme={activeTheme}
                  onSelectTheme={setActiveTheme}
                  menuAlign="right"
                />

                {confirmDeleteWorkspace ? (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-2 py-1">
                    <span className="text-[11px] font-medium text-red-600 dark:text-red-300 px-1 whitespace-nowrap">
                      ¿Eliminar?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteSermon(activeSermon.id)}
                      className="min-h-[32px] px-2.5 py-1 text-xs font-semibold rounded-md bg-red-600 text-white hover:bg-red-700 whitespace-nowrap"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteWorkspace(false)}
                      className="min-h-[32px] px-2 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    title="Eliminar este sermón"
                    aria-label="Eliminar este sermón"
                    onClick={() => setConfirmDeleteWorkspace(true)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-red-500/40 hover:text-red-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">Eliminar</span>
                  </button>
                )}
              </div>
            </div>

            {/* Sermon metadata inputs (Always open on lg:, collapsible on mobile) */}
            <div
              className={`${
                mobileMetaOpen ? 'grid' : 'hidden lg:grid'
              } grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-1`}
            >
              <div className="lg:col-span-3 min-w-0">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  Sermón activo
                </label>
                <select
                  aria-label="Seleccionar sermón activo"
                  value={activeSermon.id}
                  onChange={(e) => selectSermonAndSyncStage(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {sermons.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.passage ? `${s.passage} — ${s.title}` : s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3 min-w-0">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  Título del sermón
                </label>
                <input
                  type="text"
                  value={activeSermon.title}
                  onChange={(e) =>
                    updateActiveSermon((prev) => ({...prev, title: e.target.value}))
                  }
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2 min-w-0">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  Pasaje / Perícopa
                </label>
                <input
                  type="text"
                  value={activeSermon.passage}
                  onChange={(e) =>
                    updateActiveSermon((prev) => ({...prev, passage: e.target.value}))
                  }
                  placeholder="Ej. Filipenses 2:1-11"
                  className="mt-1 min-h-[42px] font-mono-tabular w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2 min-w-0">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  Serie
                </label>
                <input
                  type="text"
                  value={activeSermon.seriesName}
                  onChange={(e) =>
                    updateActiveSermon((prev) => ({...prev, seriesName: e.target.value}))
                  }
                  placeholder="Nombre de la serie"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-2 min-w-0">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  Domingo de predicación
                </label>
                <input
                  type="date"
                  value={activeSermon.targetDate}
                  onChange={(e) =>
                    updateActiveSermon((prev) => ({...prev, targetDate: e.target.value}))
                  }
                  className="mt-1 min-h-[42px] font-mono-tabular w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Two-column Workspace: Stage Sidebar (Carousel on mobile) + Active Workbench */}
          <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">
            <StageSidebar
              sermon={activeSermon}
              activeStage={activeStage}
              onSelectStage={handleSelectStage}
            />

            <main className="min-w-0 flex-1 w-full">
              <StageHeaderAndChecklist
                sermon={activeSermon}
                stageId={activeStage}
                onToggleTask={handleToggleTask}
                onToggleMilestone={handleToggleMilestone}
                onNavigateStage={handleSelectStage}
              >
                {activeStage === 0 && (
                  <Stage0Prep
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                    onCreateSermonFromPericope={handleCreateSermonFromPericope}
                  />
                )}
                {activeStage === 1 && (
                  <Stage1Monday
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                  />
                )}
                {activeStage === 2 && (
                  <Stage2Tuesday
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                    canJumpToThursday={maxUnlockedStage >= 4}
                    onSyncBlocksToThursday={() => handleSelectStage(4)}
                  />
                )}
                {activeStage === 3 && (
                  <Stage3Wednesday
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                  />
                )}
                {activeStage === 4 && (
                  <Stage4Thursday
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                  />
                )}
                {activeStage === 5 && (
                  <Stage5Friday
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                  />
                )}
                {activeStage === 6 && (
                  <Stage6Saturday
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                  />
                )}
                {activeStage === 7 && (
                  <Stage7Sunday
                    sermon={activeSermon}
                    onUpdate={updateActiveSermon}
                    onOpenPulpitMode={() => setActiveView('pulpit')}
                  />
                )}
              </StageHeaderAndChecklist>
            </main>
          </div>
        </div>
      )}

      {/* Mobile Thumb-Zone Bottom Navigation */}
      <MobileBottomNav
        activeView={activeView}
        onChangeView={setActiveView}
      />

      {/* Modal: Nuevo sermón */}
      {isNewModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-sermon-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsNewModalOpen(false);
          }}
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/50 backdrop-blur-sm"
        >
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsNewModalOpen(false);
            }}
            className="flex min-h-full items-start sm:items-center justify-center p-3 pt-4 pb-12 sm:p-4"
          >
            <div className="w-full max-w-lg rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
                <h2
                  id="new-sermon-title"
                  className="font-display text-xl font-semibold text-[var(--text-primary)]"
                >
                  Iniciar nuevo sermón semanal
                </h2>
                <button
                  type="button"
                  aria-label="Cerrar ventana"
                  onClick={() => setIsNewModalOpen(false)}
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateSermonSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="new-sermon-provisional-title"
                    className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                  >
                    Título provisional del sermón
                  </label>
                  <input
                    id="new-sermon-provisional-title"
                    type="text"
                    required
                    value={newForm.title}
                    onChange={(e) => setNewForm({...newForm, title: e.target.value})}
                    onFocus={(e) =>
                      e.currentTarget.scrollIntoView({block: 'nearest', behavior: 'smooth'})
                    }
                    placeholder="Ej. El sacrificio vivo de nuestra vida"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="new-sermon-book"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Libro bíblico
                    </label>
                    <input
                      id="new-sermon-book"
                      type="text"
                      value={newForm.biblicalBook}
                      onChange={(e) => setNewForm({...newForm, biblicalBook: e.target.value})}
                      onFocus={(e) =>
                        e.currentTarget.scrollIntoView({block: 'nearest', behavior: 'smooth'})
                      }
                      placeholder="Ej. Romanos"
                      className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-sermon-passage"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Pasaje / Perícopa
                    </label>
                    <input
                      id="new-sermon-passage"
                      type="text"
                      required
                      value={newForm.passage}
                      onChange={(e) => setNewForm({...newForm, passage: e.target.value})}
                      onFocus={(e) =>
                        e.currentTarget.scrollIntoView({block: 'nearest', behavior: 'smooth'})
                      }
                      placeholder="Ej. Romanos 12:1-2"
                      className="min-h-[44px] font-mono-tabular w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="new-sermon-series"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Nombre de la serie
                    </label>
                    <input
                      id="new-sermon-series"
                      type="text"
                      value={newForm.seriesName}
                      onChange={(e) => setNewForm({...newForm, seriesName: e.target.value})}
                      onFocus={(e) =>
                        e.currentTarget.scrollIntoView({block: 'nearest', behavior: 'smooth'})
                      }
                      placeholder="Ej. Vida transformada"
                      className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-sermon-date"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Domingo de predicación
                    </label>
                    <input
                      id="new-sermon-date"
                      type="date"
                      value={newForm.targetDate}
                      onChange={(e) => setNewForm({...newForm, targetDate: e.target.value})}
                      className="min-h-[44px] font-mono-tabular w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-hairline)]">
                  <button
                    type="button"
                    onClick={() => setIsNewModalOpen(false)}
                    className="min-h-[44px] px-4 py-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2 text-xs font-semibold rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
                  >
                    Crear sermón
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <footer className="no-print hidden md:block border-t border-[var(--border-hairline)] py-4 px-6">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>
            Basado en el proceso semanal de preparación de sermones de Exegética.net
          </span>
          <span>
            PWA con guardado local y soporte sin conexión
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [sermons, setSermons] = useState<SermonProject[]>(loadInitialSermons);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SERMONS, JSON.stringify(sermons));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [sermons]);

  return (
    <ErrorBoundary>
      <AuditProvider>
        <AppContent sermons={sermons} setSermons={setSermons} />
      </AuditProvider>
    </ErrorBoundary>
  );
}
