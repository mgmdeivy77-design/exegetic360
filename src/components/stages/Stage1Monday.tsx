import {Minus, Plus} from 'lucide-react';
import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {PassageAnnotator} from '../PassageAnnotator';
import {SermonProject} from '../../types/sermon';

interface Stage1MondayProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

export function Stage1Monday({sermon, onUpdate}: Stage1MondayProps) {
  const {monday} = sermon;

  const updateMonday = <K extends keyof SermonProject['monday']>(
    key: K,
    value: SermonProject['monday'][K],
  ) => {
    onUpdate((prev) => ({
      ...prev,
      monday: {...prev.monday, [key]: value},
    }));
  };

  return (
    <div className="space-y-8">
      {/* Texto bíblico de la perícopa */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <label className="text-base font-semibold text-[var(--text-primary)]">
              Texto bíblico de la perícopa
            </label>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
              {sermon.passage || 'Sin referencia asignada'}
            </span>
          </div>
          <FieldAuditTrigger
            sermon={sermon}
            stageId={1}
            fieldKey="sermon.passageText"
            fieldLabel="Texto bíblico de la perícopa"
            fieldGuidance="Verifica que el texto pegado corresponda realmente al pasaje indicado y que no falten versículos o cortes importantes de la unidad literaria."
            fieldValue={sermon.passageText}
            allowApply={false}
          />
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Pega aquí el texto bíblico completo del pasaje (en tu traducción de estudio o traducción propia) para tenerlo siempre visible durante la semana.
        </p>
        <textarea
          rows={6}
          value={sermon.passageText}
          onChange={(e) =>
            onUpdate((prev) => ({
              ...prev,
              passageText: e.target.value,
            }))
          }
          placeholder="Pega aquí los versículos de la porción bíblica..."
          className={`mt-2.5 ${INPUT_CLASS}`}
        />
        <FieldAuditPanel sermonId={sermon.id} fieldKey="sermon.passageText" />
        <div className="mt-4">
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
          />
        </div>
      </section>

      {/* L1. Contexto inmediato */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            L1. Contexto inmediato (antes y después)
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Describe brevemente qué precede y qué sigue a tu porción para entender las transiciones del autor.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Qué precede inmediatamente al pasaje
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={1}
                fieldKey="monday.precedingContext"
                fieldLabel="L1. Contexto inmediato anterior"
                fieldGuidance="Comprueba la precisión bíblica de lo que precede inmediatamente al pasaje y la conexión lógica con los primeros versículos."
                fieldValue={monday.precedingContext}
              />
            </div>
            <textarea
              rows={4}
              value={monday.precedingContext}
              onChange={(e) => updateMonday('precedingContext', e.target.value)}
              placeholder="Resume el pasaje anterior y cómo conecta con el versículo inicial..."
              className={`mt-1.5 ${INPUT_CLASS}`}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="monday.precedingContext"
              onApplySuggestion={(text) => updateMonday('precedingContext', text)}
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Qué sigue inmediatamente después
              </label>
              <FieldAuditTrigger
                sermon={sermon}
                stageId={1}
                fieldKey="monday.followingContext"
                fieldLabel="L1. Contexto inmediato posterior"
                fieldGuidance="Comprueba la precisión bíblica de lo que sigue inmediatamente después y cómo continúa el argumento del autor."
                fieldValue={monday.followingContext}
              />
            </div>
            <textarea
              rows={4}
              value={monday.followingContext}
              onChange={(e) => updateMonday('followingContext', e.target.value)}
              placeholder="Resume cómo continúa o aplica el autor este pasaje en la sección siguiente..."
              className={`mt-1.5 ${INPUT_CLASS}`}
            />
            <FieldAuditPanel
              sermonId={sermon.id}
              fieldKey="monday.followingContext"
              onApplySuggestion={(text) => updateMonday('followingContext', text)}
            />
          </div>
        </div>
      </section>

      {/* L2. Lecturas repetidas y observaciones */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              L2. Lecturas repetidas y observaciones de la porción
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Lee el texto en varias traducciones y registra verbos clave, repeticiones, contrastes y preguntas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="text-xs text-[var(--text-muted)]">Lecturas:</span>
            <button
              type="button"
              aria-label="Disminuir lecturas de la porción"
              onClick={() =>
                updateMonday('repeatedReadingsCount', Math.max(0, monday.repeatedReadingsCount - 1))
              }
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="font-mono-tabular text-base font-semibold w-8 text-center text-[var(--text-primary)]">
              {monday.repeatedReadingsCount}
            </span>
            <button
              type="button"
              aria-label="Aumentar lecturas de la porción"
              onClick={() =>
                updateMonday('repeatedReadingsCount', monday.repeatedReadingsCount + 1)
              }
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={1}
              fieldKey="monday.readingObservations"
              fieldLabel="L2. Observaciones textuales de la porción"
              fieldGuidance="Verifica que las observaciones de verbos, conectores, contrastes y estructura respondan exactamente a lo que dice el texto sin forzar interpretaciones prematuras."
              fieldValue={monday.readingObservations}
            />
          </div>
        </div>

        <textarea
          rows={5}
          value={monday.readingObservations}
          onChange={(e) => updateMonday('readingObservations', e.target.value)}
          placeholder="Observa imperativos, conectores ('por tanto', 'porque'), cambios de tiempo verbal o tono..."
          className={INPUT_CLASS}
        />
        <FieldAuditPanel
          sermonId={sermon.id}
          fieldKey="monday.readingObservations"
          onApplySuggestion={(text) => updateMonday('readingObservations', text)}
        />
      </section>

      {/* L3 & L4 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-[var(--border-hairline)] pt-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              L3. Aportación al contexto y argumento del libro
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={1}
              fieldKey="monday.contributionToArgument"
              fieldLabel="L3. Aportación al argumento del libro"
              fieldGuidance="Evalúa si explica claramente por qué el autor incluyó esta perícopa aquí y cómo hace avanzar el argumento central del libro."
              fieldValue={monday.contributionToArgument}
              extraContext={`Contexto anterior: ${monday.precedingContext}\nContexto posterior: ${monday.followingContext}`}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Redacta un párrafo explicando qué aporta este pasaje al argumento global de {sermon.biblicalBook || 'la obra'}.
          </p>
          <textarea
            rows={5}
            value={monday.contributionToArgument}
            onChange={(e) => updateMonday('contributionToArgument', e.target.value)}
            placeholder="¿Por qué está colocado este pasaje justo aquí y qué perdería el libro sin él?"
            className={`mt-2.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="monday.contributionToArgument"
            onApplySuggestion={(text) => updateMonday('contributionToArgument', text)}
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              L4. Cuestiones contextuales e histórico-culturales
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={1}
              fieldKey="monday.contextualQuestions"
              fieldLabel="L4. Cuestiones contextuales e histórico-culturales"
              fieldGuidance="Verifica el rigor histórico-cultural, geográfico e intertextual (citas o ecos del AT) evitando mitos o anacronismos históricos."
              fieldValue={monday.contextualQuestions}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Investiga trasfondo geográfico, costumbres, citas del Antiguo Testamento o tensiones históricas concretas.
          </p>
          <textarea
            rows={5}
            value={monday.contextualQuestions}
            onChange={(e) => updateMonday('contextualQuestions', e.target.value)}
            placeholder="Anota hallazgos históricos, sociales o intertextuales relevantes..."
            className={`mt-2.5 ${INPUT_CLASS}`}
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="monday.contextualQuestions"
            onApplySuggestion={(text) => updateMonday('contextualQuestions', text)}
          />
        </div>
      </section>
    </div>
  );
}
