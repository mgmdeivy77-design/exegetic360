import {useRef, useState} from 'react';
import {
  Copy,
  Download,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {STAGES} from '../data/methodology';
import {ThemeId} from '../data/themes';
import {SermonProject} from '../types/sermon';
import {PWAInstallButton} from './PWAInstallButton';
import {ThemeSelector} from './ThemeSelector';

interface SeriesViewProps {
  sermons: SermonProject[];
  activeSermonId: string;
  activeTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  onSelectSermon: (id: string) => void;
  onDuplicateSermon: (id: string) => void;
  onDeleteSermon: (id: string) => void;
  onImportSermons: (imported: SermonProject[]) => void;
  onRestoreSampleSermon: () => void;
  onCreateNewSermon: () => void;
}

export function SeriesView({
  sermons,
  activeSermonId,
  activeTheme,
  onSelectTheme,
  onSelectSermon,
  onDuplicateSermon,
  onDeleteSermon,
  onImportSermons,
  onRestoreSampleSermon,
  onCreateNewSermon,
}: SeriesViewProps) {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalTasksCount = STAGES.reduce((acc, s) => acc + s.tasks.length, 0);

  const filtered = sermons.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.passage.toLowerCase().includes(q) ||
      s.seriesName.toLowerCase().includes(q) ||
      s.biblicalBook.toLowerCase().includes(q)
    );
  });

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(sermons, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exegetica-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: SermonProject[] = Array.isArray(parsed) ? parsed : [parsed];
      const valid = list.filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string');
      if (valid.length === 0) {
        setImportError('El archivo no contiene sermones válidos.');
        return;
      }
      onImportSermons(valid);
    } catch {
      setImportError('No se pudo leer el archivo JSON seleccionado.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-6 sm:py-8 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12 space-y-6 sm:space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Archivo de predicación · Respaldo local
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Sermones y series expositivas
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Administra tus sermones en preparación, duplica plantillas de serie o exporta un respaldo en JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <PWAInstallButton />
          <ThemeSelector
            activeTheme={activeTheme}
            onSelectTheme={onSelectTheme}
            menuAlign="responsive"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar JSON
          </button>
          {sermons.length > 0 && (
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar respaldo
            </button>
          )}
        </div>
      </div>

      {importError && (
        <div className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
          {importError}
        </div>
      )}

      {sermons.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título, pasaje, libro o serie..."
              className="w-full min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-10 pr-4 py-2 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
            />
          </div>
          <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
            {filtered.length} {filtered.length === 1 ? 'sermón' : 'sermones'}
          </span>
        </div>
      )}

      {sermons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 sm:p-12 text-center space-y-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              No tienes sermones activos
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              Comienza un nuevo sermón semanal desde cero o carga el estudio de ejemplo de Filipenses 2:1-11.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onCreateNewSermon}
              className="min-h-[44px] px-5 py-2 text-xs font-semibold rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
            >
              Crear nuevo sermón
            </button>
            <button
              type="button"
              onClick={onRestoreSampleSermon}
              className="min-h-[44px] px-4 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
            >
              Cargar ejemplo (Filipenses 2)
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-10 text-center space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">
            No se encontraron sermones con ese criterio.
          </p>
          <button
            type="button"
            onClick={onCreateNewSermon}
            className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
          >
            Crear nuevo sermón
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
          {filtered.map((item) => {
            const done = STAGES.reduce(
              (acc, st) => acc + st.tasks.filter((t) => item.completedTasks[t.code]).length,
              0,
            );
            const pct = Math.round((done / totalTasksCount) * 100);
            const isCurrent = item.id === activeSermonId;

            return (
              <div
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-4 sm:px-5 py-4 hover:bg-[var(--bg-subtle)]/50 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-mono-tabular font-semibold text-[var(--accent)]">
                      {item.passage || 'Sin pasaje'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.seriesName || 'Sin serie'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{item.targetDate}</span>
                    {isCurrent && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[var(--success)]">
                          Activo ahora
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] truncate">
                    {item.title}
                  </h2>
                  {item.friday.homileticIdea && (
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                      {item.friday.homileticIdea}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)] mr-1">
                    {done}/{totalTasksCount} ({pct}%)
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectSermon(item.id)}
                    className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
                  >
                    Abrir en taller
                  </button>

                  <button
                    type="button"
                    title="Duplicar sermón"
                    aria-label="Duplicar sermón"
                    onClick={() => onDuplicateSermon(item.id)}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Copy className="h-4 w-4" />
                  </button>

                  {confirmDeleteId === item.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSermon(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-xl bg-red-600 text-white hover:bg-red-700 whitespace-nowrap"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[40px] px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      title="Eliminar sermón"
                      aria-label={`Eliminar sermón ${item.title}`}
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-muted)] hover:border-red-500/40 hover:text-red-500 whitespace-nowrap"
                    >
                      <Trash2 className="h-4 w-4 shrink-0" />
                      <span>Eliminar</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
