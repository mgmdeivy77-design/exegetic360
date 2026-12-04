import {Minus, Plus, Trash2} from 'lucide-react';
import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {SeriesPericope, SermonProject} from '../../types/sermon';

interface Stage0PrepProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
  onCreateSermonFromPericope: (pericope: SeriesPericope) => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

export function Stage0Prep({
  sermon,
  onUpdate,
  onCreateSermonFromPericope,
}: Stage0PrepProps) {
  const {prep} = sermon;

  const updatePrep = <K extends keyof SermonProject['prep']>(
    key: K,
    value: SermonProject['prep'][K],
  ) => {
    onUpdate((prev) => ({
      ...prev,
      prep: {...prev.prep, [key]: value},
    }));
  };

  const addPericope = () => {
    const nextOrder = prep.pericopes.length + 1;
    const newItem: SeriesPericope = {
      id: `per-${Date.now()}`,
      order: nextOrder,
      passage: '',
      title: '',
      targetDate: sermon.targetDate,
      theme: '',
    };
    updatePrep('pericopes', [...prep.pericopes, newItem]);
  };

  const updatePericope = (
    id: string,
    field: keyof SeriesPericope,
    value: string | number,
  ) => {
    updatePrep(
      'pericopes',
      prep.pericopes.map((item) => (item.id === id ? {...item, [field]: value} : item)),
    );
  };

  const removePericope = (id: string) => {
    updatePrep(
      'pericopes',
      prep.pericopes
        .filter((item) => item.id !== id)
        .map((item, idx) => ({...item, order: idx + 1})),
    );
  };

  return (
    <div className="space-y-8">
      {/* P1. Lectura panorámica repetida */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              P1. Registro de lectura panorámica del libro
            </h3>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Lleva la cuenta de cuántas veces has leído el libro completo de corrido antes y durante la serie.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label="Disminuir lecturas panorámicas"
              onClick={() => updatePrep('panoramicReadings', Math.max(0, prep.panoramicReadings - 1))}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="font-mono-tabular text-xl font-semibold w-12 text-center text-[var(--text-primary)]">
              {prep.panoramicReadings}
            </span>
            <button
              type="button"
              aria-label="Aumentar lecturas panorámicas"
              onClick={() => updatePrep('panoramicReadings', prep.panoramicReadings + 1)}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* P2 & P3 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-[var(--border-hairline)] pt-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              P2. Observaciones y preguntas iniciales
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={0}
              fieldKey="prep.observationsAndQuestions"
              fieldLabel="P2. Observaciones y preguntas iniciales"
              fieldGuidance="Verifica que las observaciones surjan del texto del libro completo (palabras repetidas, contrastes, temas) y que las preguntas guíen una lectura fiel."
              fieldValue={prep.observationsAndQuestions}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Temas recurrentes, tensiones del argumento y preguntas abiertas durante la lectura global.
          </p>
          <textarea
            rows={5}
            value={prep.observationsAndQuestions}
            onChange={(e) => updatePrep('observationsAndQuestions', e.target.value)}
            placeholder="Anota repeticiones clave, contrastes y dudas iniciales..."
            className={`mt-2.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="prep.observationsAndQuestions"
            onApplySuggestion={(text) => updatePrep('observationsAndQuestions', text)}
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              P3. Recursos y bibliografía de la serie
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={0}
              fieldKey="prep.resourcesList"
              fieldLabel="P3. Recursos y bibliografía de la serie"
              fieldGuidance="Evalúa si la selección de comentarios, traducciones y diccionarios bíblicos es equilibrada y sólida para un estudio exegético serio del libro."
              fieldValue={prep.resourcesList}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Comentarios exegéticos, diccionarios, traducciones bíblicas y herramientas seleccionadas.
          </p>
          <textarea
            rows={5}
            value={prep.resourcesList}
            onChange={(e) => updatePrep('resourcesList', e.target.value)}
            placeholder="Ej. CEPNT, Comentario NICNT, Biblia LBLA / NVI..."
            className={`mt-2.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="prep.resourcesList"
            onApplySuggestion={(text) => updatePrep('resourcesList', text)}
          />
        </div>
      </section>

      {/* P4. Información introductoria */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-5">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            P4. Síntesis introductoria del libro
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Resume los datos históricos y teológicos en bloques claros para reutilizarlos a lo largo de la serie.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Autor y fecha aproximada
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={0}
                fieldKey="prep.authorAndDate"
                fieldLabel="P4. Autor y fecha aproximada"
                fieldGuidance="Comprueba la exactitud histórica y bíblica sobre autoría, fecha y lugar de redacción del libro."
                fieldValue={prep.authorAndDate}
              />
            </div>
            <textarea
              rows={3}
              value={prep.authorAndDate}
              onChange={(e) => updatePrep('authorAndDate', e.target.value)}
              placeholder="¿Quién escribe, desde dónde y en qué año o circunstancia?"
              className={`mt-1.5 ${INPUT_CLASS}`}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="prep.authorAndDate"
              onApplySuggestion={(text) => updatePrep('authorAndDate', text)}
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Destinatarios y circunstancias originales
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={0}
                fieldKey="prep.recipientsAndCircumstances"
                fieldLabel="P4. Destinatarios y circunstancias originales"
                fieldGuidance="Verifica la fidelidad histórico-cultural sobre quiénes recibieron originalmente este libro y qué situación atravesaban."
                fieldValue={prep.recipientsAndCircumstances}
              />
            </div>
            <textarea
              rows={3}
              value={prep.recipientsAndCircumstances}
              onChange={(e) => updatePrep('recipientsAndCircumstances', e.target.value)}
              placeholder="¿Qué enfrentaban los oyentes originales en su contexto?"
              className={`mt-1.5 ${INPUT_CLASS}`}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="prep.recipientsAndCircumstances"
              onApplySuggestion={(text) => updatePrep('recipientsAndCircumstances', text)}
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Propósito y teología central del libro
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={0}
              fieldKey="prep.bookPurposeAndTheology"
              fieldLabel="P4. Propósito y teología central del libro"
              fieldGuidance="Evalúa si el propósito y la teología expresados reflejan fielmente el argumento global del libro bíblico sin reduccionismos."
              fieldValue={prep.bookPurposeAndTheology}
            />
          </div>
          <textarea
            rows={3}
            value={prep.bookPurposeAndTheology}
            onChange={(e) => updatePrep('bookPurposeAndTheology', e.target.value)}
            placeholder="¿Por qué fue escrito este libro y cuál es su enseñanza teológica dominante?"
            className={`mt-1.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="prep.bookPurposeAndTheology"
            onApplySuggestion={(text) => updatePrep('bookPurposeAndTheology', text)}
          />
        </div>
      </section>

      {/* P5. Líneas maestras */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-base font-semibold text-[var(--text-primary)]">
            P5. Líneas maestras del libro (meta-bosquejo)
          </label>
          <FieldAuditTrigger
            sermon={sermon}
            stageId={0}
            fieldKey="prep.masterLines"
            fieldLabel="P5. Líneas maestras del libro"
            fieldGuidance="Audita si la estructura general (meta-bosquejo) sigue las divisiones naturales del libro bíblico y cubre sus capítulos con lógica."
            fieldValue={prep.masterLines}
          />
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Traza la estructura global del libro para ubicar cómo encaja cada sermón en el recorrido completo.
        </p>
        <textarea
          rows={6}
          value={prep.masterLines}
          onChange={(e) => updatePrep('masterLines', e.target.value)}
          placeholder="I. Introducción y propósito...&#10;II. Desarrollo principal..."
          className={`mt-2.5 ${INPUT_CLASS}`}
        />
        <FieldAuditPanel
          sermonId={sermon.id}
          fieldKey="prep.masterLines"
          onApplySuggestion={(text) => updatePrep('masterLines', text)}
        />
      </section>

      {/* P6. Distribución de perícopas */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              P6. Distribución de perícopas de la serie
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Divide el libro en porciones lógicas basadas en su estructura y asigna fechas de predicación.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {prep.pericopes.length > 0 && (
              <FieldAuditTrigger
                sermon={sermon}
                stageId={0}
                fieldKey="prep.pericopes"
                fieldLabel="P6. Distribución de perícopas de la serie"
                fieldGuidance="Evalúa si los cortes de cada perícopa respetan las unidades lógicas naturales del libro y si los títulos/temas mantienen coherencia expositiva."
                allowApply={false}
                fieldValue={prep.pericopes
                  .map(
                    (p) =>
                      `#${p.order} ${p.passage || '(sin pasaje)'} — ${p.title || '(sin título)'} | Énfasis: ${p.theme || '(sin tema)'}`,
                  )
                  .join('\n')}
              />
            )}
            <button
              type="button"
              onClick={addPericope}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Añadir perícopa
            </button>
          </div>
        </div>

        <FieldAuditPanel sermonId={sermon.id} fieldKey="prep.pericopes" />

        {prep.pericopes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--text-muted)]">
            Aún no has distribuido perícopas para esta serie. Añade la primera porción arriba.
          </div>
        ) : (
          <>
            {/* Mobile Cards View */}
            <div className="md:hidden space-y-3">
              {prep.pericopes.map((per) => (
                <div
                  key={per.id}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                        #{per.order}
                      </span>
                      <input
                        type="text"
                        value={per.passage}
                        onChange={(e) => updatePericope(per.id, 'passage', e.target.value)}
                        placeholder="Pasaje (ej. Fil 2:1-11)"
                        className="flex-1 min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-base font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      aria-label="Eliminar perícopa"
                      onClick={() => removePericope(per.id)}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={per.title}
                    onChange={(e) => updatePericope(per.id, 'title', e.target.value)}
                    placeholder="Título provisional del sermón"
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-base text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />

                  <input
                    type="text"
                    value={per.theme}
                    onChange={(e) => updatePericope(per.id, 'theme', e.target.value)}
                    placeholder="Énfasis o idea central"
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                  />

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <input
                      type="date"
                      value={per.targetDate}
                      onChange={(e) => updatePericope(per.id, 'targetDate', e.target.value)}
                      className="font-mono-tabular rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-secondary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => onCreateSermonFromPericope(per)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold hover:bg-[var(--accent-hover)] whitespace-nowrap"
                    >
                      Preparar sermón
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto border border-[var(--border-hairline)] rounded-2xl bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-muted)]">
                    <th className="py-3 px-3 w-10">#</th>
                    <th className="py-3 px-3 min-w-[120px]">Pasaje</th>
                    <th className="py-3 px-3 min-w-[160px]">Título provisional</th>
                    <th className="py-3 px-3 min-w-[150px]">Énfasis / Tema</th>
                    <th className="py-3 px-3 w-[130px]">Fecha</th>
                    <th className="py-3 px-3 w-[115px] text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                  {prep.pericopes.map((per) => (
                    <tr key={per.id} className="hover:bg-[var(--bg-subtle)]/50">
                      <td className="py-2.5 px-3 font-mono-tabular text-xs text-[var(--text-muted)]">
                        {per.order}
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={per.passage}
                          onChange={(e) => updatePericope(per.id, 'passage', e.target.value)}
                          placeholder="Ej. Fil 2:1-11"
                          className="w-full bg-transparent text-sm font-medium text-[var(--text-primary)] focus:outline-none border-b border-transparent focus:border-[var(--accent)]"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={per.title}
                          onChange={(e) => updatePericope(per.id, 'title', e.target.value)}
                          placeholder="Título del sermón"
                          className="w-full bg-transparent text-sm text-[var(--text-primary)] focus:outline-none border-b border-transparent focus:border-[var(--accent)]"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={per.theme}
                          onChange={(e) => updatePericope(per.id, 'theme', e.target.value)}
                          placeholder="Idea o tema central"
                          className="w-full bg-transparent text-xs text-[var(--text-secondary)] focus:outline-none border-b border-transparent focus:border-[var(--accent)]"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="date"
                          value={per.targetDate}
                          onChange={(e) => updatePericope(per.id, 'targetDate', e.target.value)}
                          className="font-mono-tabular bg-transparent text-xs text-[var(--text-secondary)] focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onCreateSermonFromPericope(per)}
                            className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
                          >
                            Preparar
                          </button>
                          <button
                            type="button"
                            aria-label="Eliminar perícopa"
                            onClick={() => removePericope(per.id)}
                            className="p-1.5 text-[var(--text-muted)] hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
