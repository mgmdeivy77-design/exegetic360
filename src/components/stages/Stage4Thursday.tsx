import {Download, Plus, Trash2} from 'lucide-react';
import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {HermeneuticalPoint, SermonProject} from '../../types/sermon';

interface Stage4ThursdayProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

const SUB_INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

export function Stage4Thursday({sermon, onUpdate}: Stage4ThursdayProps) {
  const {thursday, wednesday, tuesday} = sermon;

  const updateThursday = <K extends keyof SermonProject['thursday']>(
    key: K,
    value: SermonProject['thursday'][K],
  ) => {
    onUpdate((prev) => ({
      ...prev,
      thursday: {...prev.thursday, [key]: value},
    }));
  };

  const addPoint = () => {
    const next: HermeneuticalPoint = {
      id: `hp-j-${Date.now()}`,
      exegeticalPoint: '',
      explain: '',
      prove: '',
      apply: '',
      deepening: '',
      appliedSummary: '',
    };
    updateThursday('points', [...thursday.points, next]);
  };

  const importFromTuesday = () => {
    const existing = new Set(
      thursday.points.map((p) => p.exegeticalPoint.trim().toLowerCase()),
    );
    const additions: HermeneuticalPoint[] = tuesday.blocks
      .filter((b) => b.summary.trim().length > 0)
      .map((b) => `${b.summary.trim()}${b.verses ? ` (${b.verses.trim()})` : ''}`)
      .filter((label) => !existing.has(label.toLowerCase()))
      .map((label, idx) => ({
        id: `hp-j-${Date.now()}-${idx}`,
        exegeticalPoint: label,
        explain: '',
        prove: '',
        apply: '',
        deepening: '',
        appliedSummary: '',
      }));

    if (additions.length > 0) {
      updateThursday('points', [...thursday.points, ...additions]);
    }
  };

  const updatePoint = (
    id: string,
    field: keyof HermeneuticalPoint,
    value: string,
  ) => {
    updateThursday(
      'points',
      thursday.points.map((p) => (p.id === id ? {...p, [field]: value} : p)),
    );
  };

  const removePoint = (id: string) => {
    updateThursday(
      'points',
      thursday.points.filter((p) => p.id !== id),
    );
  };

  return (
    <div className="space-y-8">
      {/* Puente desde Miércoles */}
      {wednesday.exegeticalIdea.trim() && (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
          <p className="text-xs font-semibold text-[var(--text-muted)]">
            Ancla desde Miércoles · Idea Exegética original
          </p>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
            {wednesday.exegeticalIdea}
          </p>
        </section>
      )}

      {/* J1 & J2 & J4 por cada punto */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              J1, J2 y J4. El puente hermenéutico por cada punto
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Aplica las tres preguntas de desarrollo (Explicar, Probar, Aplicar) y resume cómo habla Dios hoy a la iglesia.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {tuesday.blocks.some((b) => b.summary.trim()) && (
              <button
                type="button"
                onClick={importFromTuesday}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Traer bloques de Martes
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

        {thursday.points.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--text-muted)]">
            Importa los bloques estructurales del martes o añade manualmente los puntos a interpretar y aplicar.
          </div>
        ) : (
          <div className="space-y-6">
            {thursday.points.map((pt, index) => (
              <div
                key={pt.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-semibold text-[var(--accent)] mb-1">
                      J1. Punto exegético {index + 1} a interpretar
                    </label>
                    <input
                      type="text"
                      value={pt.exegeticalPoint}
                      onChange={(e) => updatePoint(pt.id, 'exegeticalPoint', e.target.value)}
                      placeholder="Afirmación principal del texto original..."
                      className={`${SUB_INPUT_CLASS} font-semibold`}
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Eliminar punto"
                    onClick={() => removePoint(pt.id)}
                    className="mt-6 min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* J2. Las tres preguntas de desarrollo */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                      <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                        1. Explicar (¿Qué requiere aclaración?)
                      </label>
                      <FieldAuditTrigger
                        sermon={sermon}
                        stageId={4}
                        fieldKey={`thursday.pt.${pt.id}.explain`}
                        fieldLabel={`J2 Explicar — Punto ${index + 1}`}
                        fieldGuidance="Evalúa si la explicación aclara con fidelidad lo que el texto original significa y evita confusiones teológicas para oyentes contemporáneos."
                        fieldValue={pt.explain}
                        extraContext={`Punto exegético: ${pt.exegeticalPoint}`}
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={pt.explain}
                      onChange={(e) => updatePoint(pt.id, 'explain', e.target.value)}
                      placeholder="¿Qué podría malentender la audiencia actual?"
                      className={SUB_INPUT_CLASS}
                    />
                    <FieldAuditPanel
                      sermonId={sermon.id}
                      fieldKey={`thursday.pt.${pt.id}.explain`}
                      onApplySuggestion={(text) => updatePoint(pt.id, 'explain', text)}
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                      <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                        2. Probar (¿Cómo comprobar su veracidad?)
                      </label>
                      <FieldAuditTrigger
                        sermon={sermon}
                        stageId={4}
                        fieldKey={`thursday.pt.${pt.id}.prove`}
                        fieldLabel={`J2 Probar — Punto ${index + 1}`}
                        fieldGuidance="Verifica que la comprobación apele sólidamente a la autoridad bíblica y la razón pastoral frente a objeciones reales."
                        fieldValue={pt.prove}
                        extraContext={`Punto exegético: ${pt.exegeticalPoint}`}
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={pt.prove}
                      onChange={(e) => updatePoint(pt.id, 'prove', e.target.value)}
                      placeholder="¿Qué objeciones surgen y por qué esto es verdad?"
                      className={SUB_INPUT_CLASS}
                    />
                    <FieldAuditPanel
                      sermonId={sermon.id}
                      fieldKey={`thursday.pt.${pt.id}.prove`}
                      onApplySuggestion={(text) => updatePoint(pt.id, 'prove', text)}
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                      <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                        3. Aplicar (¿Cómo impacta la vida hoy?)
                      </label>
                      <FieldAuditTrigger
                        sermon={sermon}
                        stageId={4}
                        fieldKey={`thursday.pt.${pt.id}.apply`}
                        fieldLabel={`J2 Aplicar — Punto ${index + 1}`}
                        fieldGuidance="Audita si la aplicación es concreta, fiel al texto y motivada por la gracia del Evangelio en lugar de caer en moralismo."
                        fieldValue={pt.apply}
                        extraContext={`Punto exegético: ${pt.exegeticalPoint}\nProfundización J3: ${pt.deepening}`}
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={pt.apply}
                      onChange={(e) => updatePoint(pt.id, 'apply', e.target.value)}
                      placeholder="Acción concreta, actitud o respuesta práctica..."
                      className={SUB_INPUT_CLASS}
                    />
                    <FieldAuditPanel
                      sermonId={sermon.id}
                      fieldKey={`thursday.pt.${pt.id}.apply`}
                      onApplySuggestion={(text) => updatePoint(pt.id, 'apply', text)}
                    />
                  </div>
                </div>

                {/* J3 & J4 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                      J3. Profundización (teología, ámbitos de vida y cultura)
                    </label>
                    <input
                      type="text"
                      value={pt.deepening}
                      onChange={(e) => updatePoint(pt.id, 'deepening', e.target.value)}
                      placeholder="Conexión con el Evangelio y matices culturales..."
                      className={SUB_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                      <label className="block text-xs font-medium text-[var(--text-muted)]">
                        J4. Resumen de interpretación aplicada (1-2 oraciones)
                      </label>
                      <FieldAuditTrigger
                        sermon={sermon}
                        stageId={4}
                        fieldKey={`thursday.pt.${pt.id}.appliedSummary`}
                        fieldLabel={`J4 Resumen aplicado — Punto ${index + 1}`}
                        fieldGuidance="Evalúa si resume en 1-2 oraciones claras cómo Dios habla hoy a la iglesia a través de este punto sin traicionar el sentido original."
                        fieldValue={pt.appliedSummary}
                        extraContext={`Punto exegético: ${pt.exegeticalPoint}\nExplicar: ${pt.explain}\nAplicar: ${pt.apply}`}
                      />
                    </div>
                    <input
                      type="text"
                      value={pt.appliedSummary}
                      onChange={(e) => updatePoint(pt.id, 'appliedSummary', e.target.value)}
                      placeholder="Cómo habla Dios hoy a través de este punto..."
                      className={`${SUB_INPUT_CLASS} font-medium`}
                    />
                    <FieldAuditPanel
                      sermonId={sermon.id}
                      fieldKey={`thursday.pt.${pt.id}.appliedSummary`}
                      onApplySuggestion={(text) => updatePoint(pt.id, 'appliedSummary', text)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* J3. Notas globales de contextualización */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-base font-semibold text-[var(--text-primary)]">
            J3. Óptica teológica y matices culturales generales
          </label>
          <FieldAuditTrigger
            sermon={sermon}
            stageId={4}
            fieldKey="thursday.culturalAndTheologicalNotes"
            fieldLabel="J3. Óptica teológica y matices culturales generales"
            fieldGuidance="Verifica que la aplicación del mensaje mantenga el equilibrio bíblico entre Cristo como Salvador (gracia) y Señor/modelo, conectando con la cultura actual sin distorsionar el pasaje."
            fieldValue={thursday.culturalAndTheologicalNotes}
          />
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Asegúrate de que la aplicación brote de la gracia del Evangelio (no de moralismo) y conecte con la realidad de tu congregación.
        </p>
        <textarea
          rows={3}
          value={thursday.culturalAndTheologicalNotes}
          onChange={(e) => updateThursday('culturalAndTheologicalNotes', e.target.value)}
          placeholder="Notas sobre cómo mantener el equilibrio entre Cristo como Salvador y Cristo como modelo..."
          className={`mt-2.5 ${INPUT_CLASS}`}
        />
        <FieldAuditPanel
          sermonId={sermon.id}
          fieldKey="thursday.culturalAndTheologicalNotes"
          onApplySuggestion={(text) => updateThursday('culturalAndTheologicalNotes', text)}
        />
      </section>
    </div>
  );
}
