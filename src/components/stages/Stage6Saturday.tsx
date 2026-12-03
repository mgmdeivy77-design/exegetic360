import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {HomileticPoint, SermonProject} from '../../types/sermon';

interface Stage6SaturdayProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
}

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

const SUB_INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

export function Stage6Saturday({sermon, onUpdate}: Stage6SaturdayProps) {
  const {saturday, friday} = sermon;

  const updateSaturday = <K extends keyof SermonProject['saturday']>(
    key: K,
    value: SermonProject['saturday'][K],
  ) => {
    onUpdate((prev) => ({
      ...prev,
      saturday: {...prev.saturday, [key]: value},
    }));
  };

  const updatePointField = (
    id: string,
    field: keyof HomileticPoint,
    value: string,
  ) => {
    onUpdate((prev) => ({
      ...prev,
      friday: {
        ...prev.friday,
        points: prev.friday.points.map((p) => (p.id === id ? {...p, [field]: value} : p)),
      },
    }));
  };

  const allText = [
    saturday.introductionHook,
    saturday.introductionNeedAndBridge,
    ...friday.points.flatMap((p) => [p.manuscriptBody, p.illustration, p.transition]),
    saturday.conclusionSummary,
    saturday.conclusionCall,
  ].join(' ');
  const totalWords = countWords(allText);
  const estimatedMinutes = Math.max(1, Math.round(totalWords / 130));

  return (
    <div className="space-y-8">
      {/* Live manuscript metrics */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-4">
        <div className="text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">
            Idea Homilética:
          </span>{' '}
          {friday.homileticIdea || 'Pendiente de redactar en Viernes — Bosquejo'}
        </div>
        <div className="font-mono-tabular text-xs font-semibold text-[var(--accent)] shrink-0">
          {totalWords} palabras · ~{estimatedMinutes} min de predicación
        </div>
      </section>

      {/* S1. Introducción */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            S1 (Parte A). Introducción del sermón
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Capta la atención desde una necesidad humana real y tiende un puente directo hacia el pasaje bíblico.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Gancho inicial e interés humano
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={6}
                fieldKey="saturday.introductionHook"
                fieldLabel="S1. Gancho inicial de la introducción"
                fieldGuidance="Evalúa si el gancho despierta atención real desde la experiencia humana sin caer en sensacionalismo y prepara el terreno para el pasaje bíblico."
                fieldValue={saturday.introductionHook}
              />
            </div>
            <textarea
              rows={4}
              value={saturday.introductionHook}
              onChange={(e) => updateSaturday('introductionHook', e.target.value)}
              placeholder="Pregunta, escena cotidiana o tensión real que introduce el tema..."
              className={INPUT_CLASS}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="saturday.introductionHook"
              onApplySuggestion={(text) => updateSaturday('introductionHook', text)}
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Necesidad y puente hacia el texto bíblico
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={6}
                fieldKey="saturday.introductionNeedAndBridge"
                fieldLabel="S1. Necesidad y puente hacia el texto"
                fieldGuidance="Verifica que conecte la tensión humana con la pregunta real que responde el pasaje bíblico, sin prometer soluciones ajenas al texto."
                fieldValue={saturday.introductionNeedAndBridge}
                extraContext={`Gancho inicial: ${saturday.introductionHook}`}
              />
            </div>
            <textarea
              rows={4}
              value={saturday.introductionNeedAndBridge}
              onChange={(e) => updateSaturday('introductionNeedAndBridge', e.target.value)}
              placeholder="Conecta esa tensión con la pregunta que responde el pasaje de hoy..."
              className={INPUT_CLASS}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="saturday.introductionNeedAndBridge"
              onApplySuggestion={(text) => updateSaturday('introductionNeedAndBridge', text)}
            />
          </div>
        </div>
      </section>

      {/* S2 & S3. Desarrollo punto por punto + Transiciones + Ilustraciones */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-5">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            S2 y S3. Desarrollo del manuscrito, transiciones e ilustraciones
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Rellena cada punto de tu bosquejo del viernes con prosa clara para el oído, una ilustración luminosa y una transición fluida.
          </p>
        </div>

        <div className="space-y-6">
          {friday.points.map((point, index) => (
            <div
              key={point.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4"
            >
              <div className="border-b border-[var(--border-hairline)] pb-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    {point.title || `Punto ${index + 1}`}
                  </h4>
                  {point.supportingVerses && (
                    <span className="font-mono-tabular text-xs text-[var(--accent)]">
                      {point.supportingVerses}
                    </span>
                  )}
                </div>
                {point.subpoints && (
                  <p className="mt-1.5 whitespace-pre-line text-xs text-[var(--text-muted)]">
                    {point.subpoints}
                  </p>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                    S2. Desarrollo escrito del punto (manuscrito o notas amplias)
                  </label>
                  <FieldAuditTrigger
                    sermon={sermon}
                    stageId={6}
                    fieldKey={`saturday.pt.${point.id}.manuscriptBody`}
                    fieldLabel={`S2. Manuscrito — ${point.title || `Punto ${index + 1}`}`}
                    fieldGuidance="Audita claridad oral, fidelidad expositiva al texto del pasaje (evitando alegorismos o moralismo) y coherencia con los subpuntos definidos."
                    fieldValue={point.manuscriptBody}
                    extraContext={`Punto: ${point.title}\nSubpuntos:\n${point.subpoints}\nVersículos: ${point.supportingVerses}`}
                  />
                </div>
                <textarea
                  rows={6}
                  value={point.manuscriptBody}
                  onChange={(e) => updatePointField(point.id, 'manuscriptBody', e.target.value)}
                  placeholder="Redacta con lenguaje natural y directo cómo explicarás, demostrarás y aplicarás este punto desde el texto..."
                  className={SUB_INPUT_CLASS}
                />
                <FieldAuditPanel
                  sermonId={sermon.id}
                  fieldKey={`saturday.pt.${point.id}.manuscriptBody`}
                  onApplySuggestion={(text) => updatePointField(point.id, 'manuscriptBody', text)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      S3. Ilustración pertinente
                    </label>
                    <FieldAuditTrigger
                      sermon={sermon}
                      stageId={6}
                      fieldKey={`saturday.pt.${point.id}.illustration`}
                      fieldLabel={`S3. Ilustración — ${point.title || `Punto ${index + 1}`}`}
                      fieldGuidance="Verifica que la ilustración ilumine con precisión la verdad bíblica de este punto sin desviar la atención hacia el predicador ni introducir errores doctrinales."
                      fieldValue={point.illustration}
                      extraContext={`Punto: ${point.title}`}
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={point.illustration}
                    onChange={(e) => updatePointField(point.id, 'illustration', e.target.value)}
                    placeholder="Historia, imagen o ejemplo cotidiano que esclarezca la verdad del punto..."
                    className={SUB_INPUT_CLASS}
                  />
                  <FieldAuditPanel
                    sermonId={sermon.id}
                    fieldKey={`saturday.pt.${point.id}.illustration`}
                    onApplySuggestion={(text) => updatePointField(point.id, 'illustration', text)}
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      S3. Frase de transición al siguiente punto
                    </label>
                    <FieldAuditTrigger
                      sermon={sermon}
                      stageId={6}
                      fieldKey={`saturday.pt.${point.id}.transition`}
                      fieldLabel={`S3. Transición — ${point.title || `Punto ${index + 1}`}`}
                      fieldGuidance="Evalúa si la frase conecta de manera natural y lógica este punto con el siguiente manteniendo el hilo argumental del texto."
                      fieldValue={point.transition}
                      extraContext={`Punto actual: ${point.title}\nSiguiente punto: ${friday.points[index + 1]?.title || '(Conclusión)'}`}
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={point.transition}
                    onChange={(e) => updatePointField(point.id, 'transition', e.target.value)}
                    placeholder="Oración puente que conecta este punto con el siguiente..."
                    className={SUB_INPUT_CLASS}
                  />
                  <FieldAuditPanel
                    sermonId={sermon.id}
                    fieldKey={`saturday.pt.${point.id}.transition`}
                    onApplySuggestion={(text) => updatePointField(point.id, 'transition', text)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* S1 (Parte B). Conclusión */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            S1 (Parte B). Conclusión y llamado
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Recapitula con claridad la idea central y deja un llamado pastoral concreto centrado en el Evangelio.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Recapitulación de la idea central
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={6}
                fieldKey="saturday.conclusionSummary"
                fieldLabel="S1. Recapitulación de la conclusión"
                fieldGuidance="Comprueba que recapitule con fidelidad el recorrido del pasaje y la Idea Homilética sin abrir temas nuevos al cierre."
                fieldValue={saturday.conclusionSummary}
              />
            </div>
            <textarea
              rows={4}
              value={saturday.conclusionSummary}
              onChange={(e) => updateSaturday('conclusionSummary', e.target.value)}
              placeholder="Resume el recorrido del pasaje sin abrir puntos nuevos..."
              className={INPUT_CLASS}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="saturday.conclusionSummary"
              onApplySuggestion={(text) => updateSaturday('conclusionSummary', text)}
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Llamado final y respuesta a Dios
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={6}
                fieldKey="saturday.conclusionCall"
                fieldLabel="S1. Llamado final del sermón"
                fieldGuidance="Audita que el llamado final sea pastoral, práctico y arraigado en la gracia de Cristo y la promesa del pasaje, evitando presión legalista."
                fieldValue={saturday.conclusionCall}
              />
            </div>
            <textarea
              rows={4}
              value={saturday.conclusionCall}
              onChange={(e) => updateSaturday('conclusionCall', e.target.value)}
              placeholder="¿Qué paso de fe y obediencia invita este texto a dar hoy?"
              className={INPUT_CLASS}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="saturday.conclusionCall"
              onApplySuggestion={(text) => updateSaturday('conclusionCall', text)}
            />
          </div>
        </div>
      </section>

      {/* S4. Revisión y perfeccionamiento */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-base font-semibold text-[var(--text-primary)]">
            S4. Notas de revisión y recorte final
          </label>
          <FieldAuditTrigger
            sermon={sermon}
            stageId={6}
            fieldKey="saturday.revisionNotes"
            fieldLabel="S4. Notas de revisión y recorte final"
            fieldGuidance="Verifica si las notas de ajuste cuidan la claridad oral, el equilibrio de tono pastoral y la fidelidad al mensaje central."
            fieldValue={saturday.revisionNotes}
          />
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Verifica si sobran explicaciones técnicas, ajusta el tono pastoral y limpia frases rebuscadas antes de descansar.
        </p>
        <textarea
          rows={3}
          value={saturday.revisionNotes}
          onChange={(e) => updateSaturday('revisionNotes', e.target.value)}
          placeholder="Ajustes finales, recortes o recordatorios de tono..."
          className={`mt-2.5 ${INPUT_CLASS}`}
        />
        <FieldAuditPanel
          sermonId={sermon.id}
          fieldKey="saturday.revisionNotes"
          onApplySuggestion={(text) => updateSaturday('revisionNotes', text)}
        />
      </section>
    </div>
  );
}
