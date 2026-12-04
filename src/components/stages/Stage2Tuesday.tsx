import {useState} from 'react';
import {ArrowDown, ArrowRight, ArrowUp, Check, Plus, Trash2} from 'lucide-react';
import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {PassageAnnotator} from '../PassageAnnotator';
import {LITERARY_GENRES} from '../../data/methodology';
import {
  HermeneuticalPoint,
  PassageHighlight,
  SermonProject,
  StructuralBlock,
} from '../../types/sermon';

interface Stage2TuesdayProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
  canJumpToThursday: boolean;
  onSyncBlocksToThursday: () => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

const SUB_INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

export function Stage2Tuesday({
  sermon,
  onUpdate,
  canJumpToThursday,
  onSyncBlocksToThursday,
}: Stage2TuesdayProps) {
  const {tuesday} = sermon;
  const [syncSaved, setSyncSaved] = useState(false);

  const updateTuesday = <K extends keyof SermonProject['tuesday']>(
    key: K,
    value: SermonProject['tuesday'][K],
  ) => {
    setSyncSaved(false);
    onUpdate((prev) => ({
      ...prev,
      tuesday: {...prev.tuesday, [key]: value},
    }));
  };

  const addBlock = () => {
    const next: StructuralBlock = {
      id: `blk-${Date.now()}`,
      verses: '',
      clause: '',
      relation: '',
      summary: '',
    };
    updateTuesday('blocks', [...tuesday.blocks, next]);
  };

  const updateBlock = (
    id: string,
    field: keyof StructuralBlock,
    value: string,
  ) => {
    updateTuesday(
      'blocks',
      tuesday.blocks.map((b) => (b.id === id ? {...b, [field]: value} : b)),
    );
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= tuesday.blocks.length) return;
    const copy = [...tuesday.blocks];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    updateTuesday('blocks', copy);
  };

  const removeBlock = (id: string) => {
    updateTuesday(
      'blocks',
      tuesday.blocks.filter((b) => b.id !== id),
    );
  };

  const validBlocksCount = tuesday.blocks.filter((b) => b.summary.trim().length > 0).length;

  const handleSyncToThursday = () => {
    onUpdate((prev) => {
      const existingByText = new Set(
        prev.thursday.points.map((p) => p.exegeticalPoint.trim().toLowerCase()),
      );
      const additions: HermeneuticalPoint[] = prev.tuesday.blocks
        .filter((b) => b.summary.trim().length > 0)
        .map((b) => ({
          label: `${b.summary.trim()}${b.verses ? ` (${b.verses.trim()})` : ''}`,
        }))
        .filter((item) => !existingByText.has(item.label.toLowerCase()))
        .map((item, idx) => ({
          id: `hp-j-${Date.now()}-${idx}`,
          exegeticalPoint: item.label,
          explain: '',
          prove: '',
          apply: '',
          deepening: '',
          appliedSummary: '',
        }));

      return {
        ...prev,
        thursday: {
          ...prev.thursday,
          points: [...prev.thursday.points, ...additions],
        },
      };
    });
    if (canJumpToThursday) {
      onSyncBlocksToThursday();
    } else {
      setSyncSaved(true);
    }
  };

  const handleGenerateBlocksFromHighlights = (highlights: PassageHighlight[]) => {
    const blockMarks = highlights.filter((h) => h.category === 'bloque');
    const sourceMarks =
      blockMarks.length > 0
        ? blockMarks
        : highlights.filter((h) => h.category === 'conector');
    if (sourceMarks.length === 0) return;

    const nonBlankExisting = tuesday.blocks.filter(
      (b) => b.verses.trim() || b.clause.trim() || b.relation.trim() || b.summary.trim(),
    );
    const existingClauses = new Set(
      nonBlankExisting.map((b) => b.clause.trim().toLowerCase()),
    );

    const newBlocks: StructuralBlock[] = sourceMarks
      .filter((m) => !existingClauses.has(m.text.trim().toLowerCase()))
      .map((m, idx) => {
        const leadingVerse = sermon.passageText
          .slice(Math.max(0, m.start - 6), m.start + 12)
          .match(/(?:^|\s)(\d{1,3})\s+/);
        const verseHint = leadingVerse ? `v. ${leadingVerse[1]}` : '';
        return {
          id: `blk-${Date.now()}-${idx}`,
          verses: verseHint,
          clause: m.text,
          relation: m.category === 'conector' ? 'Conector lógico' : 'Cambio de unidad / bloque',
          summary: m.note || '',
        };
      });

    if (newBlocks.length > 0) {
      updateTuesday('blocks', [...nonBlankExisting, ...newBlocks]);
    }
  };

  return (
    <div className="space-y-8">
      {/* M1. Género literario */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              M1. Género literario del pasaje
            </label>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Identifica el género predominante (o subgénero combinado) de tu porción.
            </p>
            <select
              value={tuesday.literaryGenre}
              onChange={(e) => updateTuesday('literaryGenre', e.target.value)}
              className={`mt-2.5 min-h-[44px] ${INPUT_CLASS}`}
            >
              {LITERARY_GENRES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-sm font-semibold text-[var(--text-primary)]">
                Implicaciones interpretativas del género
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={2}
                fieldKey="tuesday.genreImplications"
                fieldLabel="M1. Implicaciones interpretativas del género"
                fieldGuidance="Evalúa si las reglas hermenéuticas identificadas corresponden al género literario seleccionado y se aplican correctamente a este pasaje."
                fieldValue={tuesday.genreImplications}
                extraContext={`Género seleccionado: ${tuesday.literaryGenre}`}
              />
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              ¿Cómo condiciona este género la forma de interpretar e ilustrar el texto?
            </p>
            <textarea
              rows={3}
              value={tuesday.genreImplications}
              onChange={(e) => updateTuesday('genreImplications', e.target.value)}
              placeholder="Ej. En una epístola los imperativos fluyen de los indicativos; en poesía hay paralelismo..."
              className={`mt-2.5 ${INPUT_CLASS}`}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="tuesday.genreImplications"
              onApplySuggestion={(text) => updateTuesday('genreImplications', text)}
            />
          </div>
        </div>
      </section>

      {/* M2. Relaciones literarias, retóricas y sintácticas */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-base font-semibold text-[var(--text-primary)]">
            M2. Relaciones literarias, retóricas y sintácticas
          </label>
          <FieldAuditTrigger
            sermon={sermon}
            stageId={2}
            fieldKey="tuesday.literaryRelations"
            fieldLabel="M2. Relaciones literarias, retóricas y sintácticas"
            fieldGuidance="Verifica que los conectores lógicos (causa, propósito, contraste, consecuencia), cláusulas principales y figuras literarias observados reflejen fielmente la sintaxis del pasaje."
            fieldValue={tuesday.literaryRelations}
          />
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Analiza conectores lógicos (causa, propósito, contraste, condición), inclusios, quiasmos y verbos principales.
        </p>
        <textarea
          rows={4}
          value={tuesday.literaryRelations}
          onChange={(e) => updateTuesday('literaryRelations', e.target.value)}
          placeholder="Ej. v. 1 'Por tanto, si...' establece la base; v. 5 introduce el himno como ejemplo; v. 9 'Por lo cual' marca la respuesta del Padre..."
          className={`mt-2.5 ${INPUT_CLASS}`}
        />
        <FieldAuditPanel
          sermonId={sermon.id}
          fieldKey="tuesday.literaryRelations"
          onApplySuggestion={(text) => updateTuesday('literaryRelations', text)}
        />
      </section>

      {/* M3 & M4. Diagrama estructural y bloques de pensamiento */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              M3 y M4. Diagrama estructural y bloques de pensamiento
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Divide el pasaje en sus bloques naturales y resume cada unidad con tus propias palabras (tu bosquejo exegético).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {validBlocksCount > 0 && (
              <button
                type="button"
                onClick={handleSyncToThursday}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--accent)]/40 text-[var(--accent)] bg-[var(--accent-soft)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {syncSaved && !canJumpToThursday ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Guardados para Jueves
                  </>
                ) : (
                  <>
                    {canJumpToThursday ? 'Enviar bloques a Jueves' : 'Guardar bloques para Jueves'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={addBlock}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Añadir bloque
            </button>
          </div>
        </div>

        <PassageAnnotator
          passage={sermon.passage}
          passageText={sermon.passageText}
          highlights={sermon.passageHighlights}
          onChangeHighlights={(next) =>
            onUpdate((prev) => ({
              ...prev,
              passageHighlights: next,
            }))
          }
          onGenerateBlocksFromHighlights={handleGenerateBlocksFromHighlights}
          blocksButtonLabel="Crear bloques desde marcas"
        />

        <div className="space-y-3">
          {tuesday.blocks.map((block, index) => (
            <div
              key={block.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)] shrink-0">
                    Bloque {index + 1}
                  </span>
                  <input
                    type="text"
                    value={block.verses}
                    onChange={(e) => updateBlock(block.id, 'verses', e.target.value)}
                    placeholder="vv. 1-2"
                    className="font-mono-tabular w-28 sm:w-36 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-2.5 py-2 text-sm sm:text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={block.relation}
                    onChange={(e) => updateBlock(block.id, 'relation', e.target.value)}
                    placeholder="Relación sintáctica"
                    className="flex-1 min-w-[160px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-2.5 py-2 text-sm sm:text-xs text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <FieldAuditTrigger
                    sermon={sermon}
                    stageId={2}
                    fieldKey={`tuesday.block.${block.id}`}
                    fieldLabel={`Bloque estructural ${index + 1} (${block.verses || 'sin versículos'})`}
                    fieldGuidance="Verifica que la división de versículos, la relación sintáctica y el resumen en propias palabras (M4) capturen con fidelidad el pensamiento del autor."
                    allowApply={true}
                    fieldValue={[
                      block.verses ? `Versículos: ${block.verses}` : '',
                      block.relation ? `Relación: ${block.relation}` : '',
                      block.clause ? `Cláusula: ${block.clause}` : '',
                      block.summary ? `Resumen M4: ${block.summary}` : '',
                    ]
                      .filter(Boolean)
                      .join('\n')}
                    extraContext={`Si sugieres una revisión en suggestedRevision, devuelve únicamente el texto mejorado para el Resumen M4 de este bloque.\nOtros bloques del pasaje:\n${tuesday.blocks
                      .map((b, i) => `Bloque ${i + 1} (${b.verses}): ${b.summary}`)
                      .join('\n')}`}
                  />
                  <button
                    type="button"
                    aria-label="Subir bloque"
                    disabled={index === 0}
                    onClick={() => moveBlock(index, -1)}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Bajar bloque"
                    disabled={index === tuesday.blocks.length - 1}
                    onClick={() => moveBlock(index, 1)}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Eliminar bloque"
                    onClick={() => removeBlock(block.id)}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Cláusula o frase principal del texto
                  </label>
                  <input
                    type="text"
                    value={block.clause}
                    onChange={(e) => updateBlock(block.id, 'clause', e.target.value)}
                    placeholder="Texto clave o estructura principal..."
                    className={SUB_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    M4. Resumen del bloque en tus propias palabras
                  </label>
                  <input
                    type="text"
                    value={block.summary}
                    onChange={(e) => updateBlock(block.id, 'summary', e.target.value)}
                    placeholder="Idea central de este bloque..."
                    className={`${SUB_INPUT_CLASS} font-medium`}
                  />
                </div>
              </div>

              <FieldAuditPanel
                sermonId={sermon.id}
                fieldKey={`tuesday.block.${block.id}`}
                onApplySuggestion={(text) => updateBlock(block.id, 'summary', text)}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
