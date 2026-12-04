import {useMemo, useState} from 'react';
import {Highlighter, Plus, Sparkles, Trash2} from 'lucide-react';
import {HighlightCategory, PassageHighlight} from '../types/sermon';

interface PassageAnnotatorProps {
  passage: string;
  passageText: string;
  highlights: PassageHighlight[];
  onChangeHighlights: (next: PassageHighlight[]) => void;
  onGenerateBlocksFromHighlights?: (highlights: PassageHighlight[]) => void;
  blocksButtonLabel?: string;
}

interface WordToken {
  text: string;
  start: number;
  end: number;
  isWord: boolean;
}

const CATEGORY_META: Record<
  HighlightCategory,
  {
    label: string;
    shortLabel: string;
    inlineClass: string;
    badgeClass: string;
  }
> = {
  verbo: {
    label: 'Verbo / Imperativo',
    shortLabel: 'Verbo',
    inlineClass: 'bg-sky-500/15 underline decoration-sky-600/70 decoration-2 underline-offset-4',
    badgeClass: 'border-sky-600/35 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  conector: {
    label: 'Conector lógico',
    shortLabel: 'Conector',
    inlineClass: 'bg-amber-500/15 underline decoration-amber-600/80 decoration-dashed decoration-2 underline-offset-4',
    badgeClass: 'border-amber-600/35 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  repeticion: {
    label: 'Repetición / Contraste',
    shortLabel: 'Repetición',
    inlineClass: 'bg-emerald-500/15 underline decoration-emerald-600/70 decoration-2 underline-offset-4',
    badgeClass: 'border-emerald-600/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  },
  bloque: {
    label: 'Corte de bloque',
    shortLabel: 'Bloque ¶',
    inlineClass: 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]/40 font-semibold',
    badgeClass: 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]',
  },
};

function tokenizePassage(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const regex = /(\S+|\s+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length,
      isWord: !/^\s+$/.test(match[0]),
    });
  }
  return tokens;
}

export function PassageAnnotator({
  passage,
  passageText,
  highlights,
  onChangeHighlights,
  onGenerateBlocksFromHighlights,
  blocksButtonLabel,
}: PassageAnnotatorProps) {
  const [activeCategory, setActiveCategory] = useState<HighlightCategory>('verbo');
  const [anchorStart, setAnchorStart] = useState<number | null>(null);
  const [anchorEnd, setAnchorEnd] = useState<number | null>(null);
  const [rangeEnd, setRangeEnd] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [blocksFeedback, setBlocksFeedback] = useState<string | null>(null);

  const tokens = useMemo(() => tokenizePassage(passageText), [passageText]);

  const resolvedHighlights = useMemo(() => {
    return highlights.map((h) => {
      const sliceMatches =
        h.start >= 0 &&
        h.end <= passageText.length &&
        passageText.slice(h.start, h.end) === h.text;
      if (sliceMatches) return h;
      const foundIdx = h.text ? passageText.indexOf(h.text) : -1;
      if (foundIdx !== -1) {
        return {...h, start: foundIdx, end: foundIdx + h.text.length};
      }
      return h;
    });
  }, [highlights, passageText]);

  const selectedStart =
    anchorStart !== null && rangeEnd !== null
      ? Math.min(anchorStart, rangeEnd)
      : anchorStart;
  const selectedEnd =
    anchorStart !== null && anchorEnd !== null && rangeEnd !== null
      ? Math.max(anchorEnd, rangeEnd)
      : anchorEnd;

  const selectedText =
    selectedStart !== null && selectedEnd !== null && selectedEnd > selectedStart
      ? passageText.slice(selectedStart, selectedEnd).trim()
      : '';

  const handleTokenTap = (tok: WordToken) => {
    if (!tok.isWord) return;
    if (anchorStart === null) {
      setAnchorStart(tok.start);
      setAnchorEnd(tok.end);
      setRangeEnd(tok.end);
      return;
    }
    if (anchorStart === tok.start && anchorEnd === tok.end && rangeEnd === tok.end) {
      // Single tap reset if tapping the exact single word again
      setAnchorStart(null);
      setAnchorEnd(null);
      setRangeEnd(null);
      return;
    }
    const nextStart = Math.min(anchorStart, tok.start);
    const nextEnd = Math.max(anchorEnd ?? tok.end, tok.end);
    setAnchorStart(nextStart);
    setAnchorEnd(nextEnd);
    setRangeEnd(nextEnd);
  };

  const handleCreateHighlight = () => {
    if (selectedStart === null || selectedEnd === null || !selectedText) return;
    const item: PassageHighlight = {
      id: `hl-${Date.now()}`,
      start: selectedStart,
      end: selectedEnd,
      text: selectedText,
      category: activeCategory,
      note: noteDraft.trim(),
    };
    onChangeHighlights([...resolvedHighlights, item].sort((a, b) => a.start - b.start));
    setAnchorStart(null);
    setAnchorEnd(null);
    setRangeEnd(null);
    setNoteDraft('');
  };

  const handleUpdateNote = (id: string, note: string) => {
    onChangeHighlights(
      resolvedHighlights.map((h) => (h.id === id ? {...h, note} : h)),
    );
  };

  const handleDeleteHighlight = (id: string) => {
    onChangeHighlights(resolvedHighlights.filter((h) => h.id !== id));
  };

  if (!passageText.trim()) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 p-4 text-xs text-[var(--text-muted)]">
        Pega primero el texto bíblico en el cuadro superior para activar el marcado interactivo de verbos, conectores, repeticiones y cortes de bloque.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Highlighter className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Marcado interactivo del texto · {passage || 'Pasaje'}
            </h4>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Toca una palabra de inicio y otra de fin para subrayar cláusulas, conectores, repeticiones o cortes estructurales.
          </p>
        </div>

        {onGenerateBlocksFromHighlights && resolvedHighlights.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onGenerateBlocksFromHighlights(resolvedHighlights);
              setBlocksFeedback('Bloques actualizados abajo');
              window.setTimeout(() => setBlocksFeedback(null), 2400);
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {blocksFeedback || blocksButtonLabel || 'Generar bloques desde marcas'}
          </button>
        )}
      </div>

      {/* Category selector */}
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(CATEGORY_META) as HighlightCategory[]).map((cat) => {
          const meta = CATEGORY_META[cat];
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? meta.badgeClass
                  : 'border-[var(--border-hairline)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* Interactive token passage */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-base sm:text-[15px] leading-8 text-[var(--text-primary)] select-none">
        {tokens.map((tok) => {
          if (!tok.isWord) {
            return <span key={`${tok.start}-${tok.end}`}>{tok.text}</span>;
          }
          const isInDraft =
            selectedStart !== null &&
            selectedEnd !== null &&
            tok.start >= selectedStart &&
            tok.end <= selectedEnd;
          const matchingHighlight = resolvedHighlights.find(
            (h) => tok.start >= h.start && tok.end <= h.end,
          );
          const isBlockStart =
            matchingHighlight?.category === 'bloque' &&
            tok.start <= matchingHighlight.start + 1;

          return (
            <button
              key={`${tok.start}-${tok.end}`}
              type="button"
              onClick={() => handleTokenTap(tok)}
              className={`inline rounded-sm px-0.5 py-0.5 transition-colors text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] ${
                isInDraft
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : matchingHighlight
                    ? CATEGORY_META[matchingHighlight.category].inlineClass
                    : 'hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {isBlockStart && (
                <span className="font-mono-tabular text-[11px] font-bold text-[var(--accent)] mr-1">
                  ¶
                </span>
              )}
              {tok.text}
            </button>
          );
        })}
      </div>

      {/* Active draft action bar */}
      {selectedText && (
        <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-subtle)] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--accent)]">
              Fragmento seleccionado ({CATEGORY_META[activeCategory].label}):
            </span>
            <button
              type="button"
              onClick={() => {
                setAnchorStart(null);
                setAnchorEnd(null);
                setRangeEnd(null);
                setNoteDraft('');
              }}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Limpiar selección
            </button>
          </div>
          <p className="text-xs italic text-[var(--text-primary)] line-clamp-2">
            “{selectedText}”
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Observación breve (ej. imperativo central, giro causal, inicio de bloque)..."
              className="min-h-[40px] flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm sm:text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCreateHighlight}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Guardar marca
            </button>
          </div>
        </div>
      )}

      {/* Existing highlights list */}
      {resolvedHighlights.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">
            Marcas registradas ({resolvedHighlights.length})
          </div>
          <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)]">
            {resolvedHighlights.map((hl) => {
              const meta = CATEGORY_META[hl.category];
              return (
                <div
                  key={hl.id}
                  className="flex flex-col md:flex-row md:items-center gap-2.5 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0 md:w-2/5">
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap shrink-0 ${meta.badgeClass}`}
                    >
                      {meta.shortLabel}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                      “{hl.text}”
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <input
                      type="text"
                      value={hl.note}
                      onChange={(e) => handleUpdateNote(hl.id, e.target.value)}
                      placeholder="Añadir nota breve..."
                      className="min-h-[36px] flex-1 min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Eliminar marca"
                      onClick={() => handleDeleteHighlight(hl.id)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-500 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
