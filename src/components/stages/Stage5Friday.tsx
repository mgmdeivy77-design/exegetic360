import {ArrowDown, ArrowUp, Download, Plus, Sparkles, Trash2} from 'lucide-react';
import {CoherenceAuditCard} from '../CoherenceAuditCard';
import {ExegeticalReferencePanel} from '../ExegeticalReferencePanel';
import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {SermonTimingSummary} from '../SermonTimingSummary';
import {PLOT_TYPES} from '../../data/methodology';
import {HomileticPoint, SermonProject} from '../../types/sermon';

interface Stage5FridayProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

const SUB_INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

export function Stage5Friday({sermon, onUpdate}: Stage5FridayProps) {
  const {friday, wednesday, thursday} = sermon;

  const updateFriday = <K extends keyof SermonProject['friday']>(
    key: K,
    value: SermonProject['friday'][K],
  ) => {
    onUpdate((prev) => ({
      ...prev,
      friday: {...prev.friday, [key]: value},
    }));
  };

  const combineHomileticIdea = () => {
    const s = friday.homileticSubject.trim();
    const c = friday.homileticComplement.trim();
    if (!s && !c) return;
    const joined = [s, c].filter(Boolean).join(' ');
    updateFriday('homileticIdea', joined.endsWith('.') ? joined : `${joined}.`);
  };

  const addPoint = () => {
    const next: HomileticPoint = {
      id: `hp-${Date.now()}`,
      title: '',
      subpoints: '',
      supportingVerses: '',
      manuscriptBody: '',
      transition: '',
      illustration: '',
    };
    updateFriday('points', [...friday.points, next]);
  };

  const importPointsFromThursday = () => {
    if (thursday.points.length === 0) return;
    const nonEmptyExisting = friday.points.filter(
      (p) =>
        p.title.trim() ||
        p.subpoints.trim() ||
        p.supportingVerses.trim() ||
        p.manuscriptBody.trim(),
    );
    const existingTitles = new Set(
      nonEmptyExisting.map((p) => p.title.trim().toLowerCase()),
    );
    const additions: HomileticPoint[] = thursday.points
      .map((pt, idx) => ({
        id: `hp-${Date.now()}-${idx}`,
        title: `${nonEmptyExisting.length + idx + 1}. ${pt.appliedSummary.trim() || pt.exegeticalPoint.trim()}`,
        subpoints: [
          pt.explain ? `- Explicación: ${pt.explain}` : '',
          pt.apply ? `- Aplicación: ${pt.apply}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        supportingVerses: '',
        manuscriptBody: '',
        transition: '',
        illustration: '',
      }))
      .filter((pt) => !existingTitles.has(pt.title.trim().toLowerCase()));

    if (additions.length > 0) {
      updateFriday('points', [...nonEmptyExisting, ...additions]);
    }
  };

  const updatePoint = (
    id: string,
    field: keyof HomileticPoint,
    value: string,
  ) => {
    updateFriday(
      'points',
      friday.points.map((p) => (p.id === id ? {...p, [field]: value} : p)),
    );
  };

  const movePoint = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= friday.points.length) return;
    const copy = [...friday.points];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    updateFriday('points', copy);
  };

  const removePoint = (id: string) => {
    updateFriday(
      'points',
      friday.points.filter((p) => p.id !== id),
    );
  };

  return (
    <div className="space-y-8">
      <ExegeticalReferencePanel sermon={sermon} defaultOpen={true} />

      <SermonTimingSummary
        sermon={sermon}
        onChangeTargetMinutes={(minutes) =>
          onUpdate((prev) => ({
            ...prev,
            sunday: {...prev.sunday, targetDurationMinutes: minutes},
          }))
        }
      />

      {/* Comparativa Idea Exegética -> Idea Homilética */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              V1. De la Idea Exegética a la Idea Homilética principal
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Traduce la verdad exegética a una proposición clara, contemporánea y memorable para el domingo sin perder fidelidad al texto.
            </p>
          </div>
          <button
            type="button"
            onClick={combineHomileticIdea}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            Combinar sujeto + complemento
          </button>
        </div>

        {wednesday.exegeticalIdea.trim() && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Idea Exegética (Miércoles)
            </span>
            <p className="mt-1 text-sm text-[var(--text-primary)]">
              {wednesday.exegeticalIdea}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Sujeto homilético (para la congregación hoy)
            </label>
            <input
              type="text"
              value={friday.homileticSubject}
              onChange={(e) => updateFriday('homileticSubject', e.target.value)}
              placeholder="Ej. La iglesia alcanza verdadera unidad cuando..."
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Complemento homilético
            </label>
            <input
              type="text"
              value={friday.homileticComplement}
              onChange={(e) => updateFriday('homileticComplement', e.target.value)}
              placeholder="Ej. adopta la mente humilde de Cristo..."
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Idea Homilética central (la frase que recordarían el lunes)
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={5}
              fieldKey="friday.homileticIdea"
              fieldLabel="V1. Idea Homilética central"
              fieldGuidance="Verifica que la Idea Homilética traduzca fielmente la Idea Exegética a lenguaje contemporáneo, directo y memorable (con sujeto + complemento), sin añadir ideas ajenas al pasaje."
              fieldValue={
                friday.homileticIdea.trim() ||
                [friday.homileticSubject, friday.homileticComplement]
                  .filter(Boolean)
                  .join(' ')
              }
              extraContext={`Sujeto homilético: ${friday.homileticSubject}\nComplemento homilético: ${friday.homileticComplement}`}
            />
          </div>
          <textarea
            rows={2}
            value={friday.homileticIdea}
            onChange={(e) => updateFriday('homileticIdea', e.target.value)}
            placeholder="Redacta la idea central del sermón en lenguaje directo y memorable..."
            className="w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] px-4 py-3 text-base font-medium leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="friday.homileticIdea"
            onApplySuggestion={(text) => updateFriday('homileticIdea', text)}
          />
        </div>
      </section>

      {/* V2 & V3 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-[var(--border-hairline)] pt-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              V2. Propósito del sermón
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={5}
              fieldKey="friday.sermonPurpose"
              fieldLabel="V2. Propósito del sermón"
              fieldGuidance="Evalúa si el propósito define una transformación espiritual concreta, fiel al texto y centrada en la obra del Evangelio en los oyentes."
              fieldValue={friday.sermonPurpose}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            ¿Qué cambio espiritual, convicción o acción esperas en los oyentes como fruto del mensaje?
          </p>
          <textarea
            rows={3}
            value={friday.sermonPurpose}
            onChange={(e) => updateFriday('sermonPurpose', e.target.value)}
            placeholder="Que la congregación..."
            className={`mt-2.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="friday.sermonPurpose"
            onApplySuggestion={(text) => updateFriday('sermonPurpose', text)}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[var(--text-primary)]">
            V3. Estrategia y trama homilética
          </label>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Elige el movimiento estructural que mejor preserve la tensión y propósito natural del pasaje.
          </p>
          <select
            value={friday.plotType}
            onChange={(e) => updateFriday('plotType', e.target.value)}
            className={`mt-2.5 min-h-[44px] ${INPUT_CLASS}`}
          >
            {PLOT_TYPES.map((pt) => (
              <option key={pt} value={pt}>
                {pt}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* V3 & V4. Bosquejo homilético desarrollado */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              V3 y V4. Bosquejo homilético y detalles de soporte
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Estructura los puntos principales del sermón con sus subpuntos y pasajes de apoyo sin forzar el texto.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {thursday.points.length > 0 && (
              <button
                type="button"
                onClick={importPointsFromThursday}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Generar base desde Jueves
              </button>
            )}
            <button
              type="button"
              onClick={addPoint}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Añadir punto
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {friday.points.map((point, index) => (
            <div
              key={point.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)] shrink-0">
                    Punto {index + 1}
                  </span>
                  <input
                    type="text"
                    value={point.title}
                    onChange={(e) => updatePoint(point.id, 'title', e.target.value)}
                    placeholder="Enunciado del punto homilético..."
                    className={`${SUB_INPUT_CLASS} font-semibold`}
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <FieldAuditTrigger
                    sermon={sermon}
                    stageId={5}
                    fieldKey={`friday.point.${point.id}`}
                    fieldLabel={`V3 y V4. Punto homilético ${index + 1}`}
                    fieldGuidance="Audita si este punto del bosquejo y sus subpuntos sostienen la Idea Homilética, fluyen naturalmente del texto bíblico y tienen apoyo escritural pertinente."
                    allowApply={false}
                    fieldValue={[
                      point.title ? `Enunciado: ${point.title}` : '',
                      point.subpoints ? `Subpuntos:\n${point.subpoints}` : '',
                      point.supportingVerses ? `Versículos de apoyo: ${point.supportingVerses}` : '',
                    ]
                      .filter(Boolean)
                      .join('\n')}
                    extraContext={`Trama elegida: ${friday.plotType}`}
                  />
                  <button
                    type="button"
                    aria-label="Subir punto"
                    disabled={index === 0}
                    onClick={() => movePoint(index, -1)}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Bajar punto"
                    disabled={index === friday.points.length - 1}
                    onClick={() => movePoint(index, 1)}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Eliminar punto"
                    onClick={() => removePoint(point.id)}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    V4. Subpuntos y desarrollo lógico
                  </label>
                  <textarea
                    rows={3}
                    value={point.subpoints}
                    onChange={(e) => updatePoint(point.id, 'subpoints', e.target.value)}
                    placeholder="- Subpunto A&#10;- Subpunto B"
                    className={SUB_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Versículos y referencias de apoyo
                  </label>
                  <textarea
                    rows={3}
                    value={point.supportingVerses}
                    onChange={(e) => updatePoint(point.id, 'supportingVerses', e.target.value)}
                    placeholder="Ej. Fil 2:1-2; Ef 4:1-3"
                    className={`font-mono-tabular ${SUB_INPUT_CLASS}`}
                  />
                </div>
              </div>

              <FieldAuditPanel
                sermonId={sermon.id}
                fieldKey={`friday.point.${point.id}`}
              />
            </div>
          ))}
        </div>
      </section>

      <CoherenceAuditCard sermon={sermon} />
    </div>
  );
}
