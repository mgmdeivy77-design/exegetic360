import {useEffect, useState} from 'react';
import {ChevronDown, ChevronUp, X} from 'lucide-react';
import {DocumentView} from './components/DocumentView';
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
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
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

export default function App() {
  const [sermons, setSermons] = useState<SermonProject[]>(loadInitialSermons);
  const [activeSermonId, setActiveSermonId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_ACTIVE);
    const list = loadInitialSermons();
    if (saved && list.some((s) => s.id === saved)) return saved;
    return list[0].id;
  });
  const [activeStage, setActiveStage] = useState<StageId>(() => {
    const list = loadInitialSermons();
    const saved = localStorage.getItem(STORAGE_KEY_ACTIVE);
    const initial = list.find((s) => s.id === saved) ?? list[0];
    return getMaxUnlockedStage(initial);
  });
  const [activeView, setActiveView] = useState<AppView>('series');
  const [activeTheme, setActiveTheme] = useState<ThemeId>(loadInitialTheme);
  const [mobileMetaOpen, setMobileMetaOpen] = useState(false);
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
    try {
      localStorage.setItem(STORAGE_KEY_SERMONS, JSON.stringify(sermons));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [sermons]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ACTIVE, activeSermonId);
  }, [activeSermonId]);

  const activeSermon =
    sermons.find((s) => s.id === activeSermonId) ?? sermons[0];
  const maxUnlockedStage = getMaxUnlockedStage(activeSermon);

  const handleSelectStage = (targetStage: StageId) => {
    setActiveStage(targetStage);
  };

  const selectSermonAndSyncStage = (targetId: string, openWorkspace = false) => {
    const target = sermons.find((s) => s.id === targetId);
    setActiveSermonId(targetId);
    setMobileMetaOpen(false);
    if (target) {
      setActiveStage(getMaxUnlockedStage(target));
    }
    if (openWorkspace) {
      setActiveView('workspace');
    }
  };

  const updateActiveSermon = (updater: (prev: SermonProject) => SermonProject) => {
    setSermons((prevList) =>
      prevList.map((item) =>
        item.id === activeSermon.id
          ? {...updater(item), updatedAt: new Date().toISOString()}
          : item,
      ),
    );
  };

  const handleToggleTask = (code: string) => {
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
    if (stageId > maxUnlockedStage) return;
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
      ...prev.map((s) =>
        s.id === activeSermon.id
          ? {
              ...s,
              prep: {
                ...s.prep,
                pericopes: s.prep.pericopes.map((p) =>
                  p.id === pericope.id ? {...p, linkedSermonId: created.id} : p,
                ),
              },
            }
          : s,
      ),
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
    setSermons((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) return prev;
      if (activeSermonId === id) {
        setActiveSermonId(remaining[0].id);
        setActiveStage(getMaxUnlockedStage(remaining[0]));
      }
      return remaining;
    });
  };

  const handleImportSermons = (imported: SermonProject[]) => {
    setSermons((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const normalized = imported
        .filter((s) => !existingIds.has(s.id))
        .map((item) => {
          const base = createEmptySermon({
            id: item.id,
            title: item.title,
            seriesName: item.seriesName,
            biblicalBook: item.biblicalBook,
            passage: item.passage,
            passageText: item.passageText,
            targetDate: item.targetDate,
          });
          return {
            ...base,
            ...item,
            completedTasks: {...base.completedTasks, ...(item.completedTasks || {})},
            reachedMilestones: {...base.reachedMilestones, ...(item.reachedMilestones || {})},
            prep: {...base.prep, ...(item.prep || {})},
            monday: {...base.monday, ...(item.monday || {})},
            tuesday: {...base.tuesday, ...(item.tuesday || {})},
            wednesday: {...base.wednesday, ...(item.wednesday || {})},
            thursday: {...base.thursday, ...(item.thursday || {})},
            friday: {...base.friday, ...(item.friday || {})},
            saturday: {...base.saturday, ...(item.saturday || {})},
            sunday: {...base.sunday, ...(item.sunday || {})},
          };
        });
      return [...normalized, ...prev];
    });
  };

  return (
    <AuditProvider>
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-150">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onCreateNewSermon={() => setIsNewModalOpen(true)}
      />

      {activeView === 'pulpit' && (
        <PulpitMode
          sermon={activeSermon}
          onExit={() => setActiveView('workspace')}
        />
      )}

      {activeView === 'series' && (
        <SeriesView
          sermons={sermons}
          activeSermonId={activeSermon.id}
          activeTheme={activeTheme}
          onSelectTheme={setActiveTheme}
          onSelectSermon={(id) => selectSermonAndSyncStage(id, true)}
          onDuplicateSermon={handleDuplicateSermon}
          onDeleteSermon={handleDeleteSermon}
          onImportSermons={handleImportSermons}
          onCreateNewSermon={() => setIsNewModalOpen(true)}
        />
      )}

      {activeView === 'document' && <DocumentView sermon={activeSermon} />}

      {activeView === 'workspace' && (
        <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 sm:py-6 pb-24 md:pb-12 space-y-5 sm:space-y-6">
          {/* Workspace Context & Controls Bar */}
          <div className="border-b border-[var(--border-hairline)] pb-4 space-y-3">
            {/* Compact top utility row on mobile + theme/PWA controls */}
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

              <div className="flex items-center gap-2 shrink-0">
                <PWAInstallButton />
                <ThemeSelector
                  activeTheme={activeTheme}
                  onSelectTheme={setActiveTheme}
                />
              </div>
            </div>

            {/* Sermon metadata inputs (Always open on lg:, collapsible on mobile) */}
            <div
              className={`${
                mobileMetaOpen ? 'grid' : 'hidden lg:grid'
              } grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1`}
            >
              <div>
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

              <div>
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

              <div>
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

              <div>
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  Serie y fecha del domingo
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={activeSermon.seriesName}
                    onChange={(e) =>
                      updateActiveSermon((prev) => ({...prev, seriesName: e.target.value}))
                    }
                    placeholder="Serie"
                    className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    type="date"
                    value={activeSermon.targetDate}
                    onChange={(e) =>
                      updateActiveSermon((prev) => ({...prev, targetDate: e.target.value}))
                    }
                    className="min-h-[42px] font-mono-tabular w-[132px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Two-column Workspace: Stage Sidebar (Carousel on mobile) + Active Workbench */}
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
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

      {/* Offline Connectivity Indicator */}
      <OfflineBanner />

      {/* Modal: Nuevo sermón */}
      {isNewModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-sermon-title"
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/50 backdrop-blur-sm"
        >
          <div className="flex min-h-full items-start sm:items-center justify-center p-3 pt-4 pb-12 sm:p-4">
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
            PWA con guardado automático local y soporte sin conexión
          </span>
        </div>
      </footer>
      </div>
    </AuditProvider>
  );
}
