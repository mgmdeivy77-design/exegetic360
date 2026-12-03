import {Plus, Sparkles, Trash2} from 'lucide-react';
import {FieldAuditPanel, FieldAuditTrigger} from '../FieldAuditBox';
import {KeyWordStudy, SermonProject} from '../../types/sermon';

interface Stage3WednesdayProps {
  sermon: SermonProject;
  onUpdate: (updater: (prev: SermonProject) => SermonProject) => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]';

const SUB_INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-base sm:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

export function Stage3Wednesday({sermon, onUpdate}: Stage3WednesdayProps) {
  const {wednesday} = sermon;

  const updateWednesday = <K extends keyof SermonProject['wednesday']>(
    key: K,
    value: SermonProject['wednesday'][K],
  ) => {
    onUpdate((prev) => ({
      ...prev,
      wednesday: {...prev.wednesday, [key]: value},
    }));
  };

  const addKeyWord = () => {
    const newItem: KeyWordStudy = {
      id: `kw-${Date.now()}`,
      term: '',
      reference: '',
      contextualSense: '',
      didacticDescription: '',
    };
    updateWednesday('keyWords', [...wednesday.keyWords, newItem]);
  };

  const updateKeyWord = (
    id: string,
    field: keyof KeyWordStudy,
    value: string,
  ) => {
    updateWednesday(
      'keyWords',
      wednesday.keyWords.map((item) => (item.id === id ? {...item, [field]: value} : item)),
    );
  };

  const removeKeyWord = (id: string) => {
    updateWednesday(
      'keyWords',
      wednesday.keyWords.filter((item) => item.id !== id),
    );
  };

  const synthesizeIdea = () => {
    const s = wednesday.exegeticalSubject.trim();
    const c = wednesday.exegeticalComplement.trim();
    if (!s && !c) return;
    const joined = [s, c].filter(Boolean).join(' ');
    updateWednesday('exegeticalIdea', joined.endsWith('.') ? joined : `${joined}.`);
  };

  return (
    <div className="space-y-8">
      {/* X1 & X2. Palabras clave y descripciones didácticas */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              X1 y X2. Palabras clave y descripciones didácticas
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Determina el sentido contextual de los términos decisivos y redáctalos de forma clara para enseñar a la iglesia.
            </p>
          </div>
          <button
            type="button"
            onClick={addKeyWord}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Añadir palabra clave
          </button>
        </div>

        {wednesday.keyWords.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--text-muted)]">
            Añade los términos clave o teológicos del pasaje para estudiar su sentido contextual y redactar su descripción didáctica.
          </div>
        ) : (
          <div className="space-y-4">
            {wednesday.keyWords.map((kw, idx) => (
              <div
                key={kw.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                    <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={kw.term}
                      onChange={(e) => updateKeyWord(kw.id, 'term', e.target.value)}
                      placeholder="Palabra o término"
                      className="flex-1 min-w-[170px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3 py-2 text-base sm:text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={kw.reference}
                      onChange={(e) => updateKeyWord(kw.id, 'reference', e.target.value)}
                      placeholder="Ref. (v. 3)"
                      className="font-mono-tabular w-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-input)] px-2.5 py-2 text-sm sm:text-xs text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <FieldAuditTrigger
                      sermon={sermon}
                      stageId={3}
                      fieldKey={`wednesday.keyword.${kw.id}`}
                      fieldLabel={`X1 y X2. Término clave: ${kw.term || `#${idx + 1}`}`}
                      fieldGuidance="Audita el sentido semántico contextual (evitando falacias etimológicas o anacronismos) y evalúa si la descripción didáctica resulta clara y fiel para la congregación."
                      allowApply={false}
                      fieldValue={[
                        kw.term ? `Término: ${kw.term}` : '',
                        kw.reference ? `Ref: ${kw.reference}` : '',
                        kw.contextualSense ? `X1 Sentido contextual: ${kw.contextualSense}` : '',
                        kw.didacticDescription ? `X2 Descripción didáctica: ${kw.didacticDescription}` : '',
                      ]
                        .filter(Boolean)
                        .join('\n')}
                    />
                    <button
                      type="button"
                      aria-label="Eliminar término"
                      onClick={() => removeKeyWord(kw.id)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                      X1. Sentido semántico contextual
                    </label>
                    <textarea
                      rows={3}
                      value={kw.contextualSense}
                      onChange={(e) => updateKeyWord(kw.id, 'contextualSense', e.target.value)}
                      placeholder="¿Qué significa este término en este pasaje específico?"
                      className={SUB_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                      X2. Descripción didáctica (para enseñar al oyente)
                    </label>
                    <textarea
                      rows={3}
                      value={kw.didacticDescription}
                      onChange={(e) => updateKeyWord(kw.id, 'didacticDescription', e.target.value)}
                      placeholder="¿Cómo explicarías este concepto en palabras claras y sin tecnicismos?"
                      className={SUB_INPUT_CLASS}
                    />
                  </div>
                </div>

                <FieldAuditPanel
                  sermonId={sermon.id}
                  fieldKey={`wednesday.keyword.${kw.id}`}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* X3. Pulir decisiones con comentarios */}
      <section className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-base font-semibold text-[var(--text-primary)]">
            X3. Contrastación con comentarios exegéticos
          </label>
          <FieldAuditTrigger
            sermon={sermon}
            stageId={3}
            fieldKey="wednesday.commentaryNotes"
            fieldLabel="X3. Contrastación con comentarios exegéticos"
            fieldGuidance="Verifica que el diálogo con comentarios exegéticos aborde las tensiones reales del pasaje con sobriedad y fidelidad al texto."
            fieldValue={wednesday.commentaryNotes}
          />
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Después de hacer tu propio análisis, consulta comentarios confiables para confirmar, matizar o corregir tus conclusiones.
        </p>
        <textarea
          rows={4}
          value={wednesday.commentaryNotes}
          onChange={(e) => updateWednesday('commentaryNotes', e.target.value)}
          placeholder="Registra aportes clave de los comentarios consultados y decisiones exegéticas resueltas..."
          className={`mt-2.5 ${INPUT_CLASS}`}
        />
        <FieldAuditPanel
          sermonId={sermon.id}
          fieldKey="wednesday.commentaryNotes"
          onApplySuggestion={(text) => updateWednesday('commentaryNotes', text)}
        />
      </section>

      {/* X4. Idea Exegética Principal */}
      <section className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              X4. Redacción de la Idea Exegética principal
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Resume en una oración fiel al autor original qué dice el pasaje, combinando Sujeto + Complemento.
            </p>
          </div>
          <button
            type="button"
            onClick={synthesizeIdea}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            Combinar sujeto + complemento
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Sujeto exegético (¿De quién/qué habla el autor?)
            </label>
            <input
              type="text"
              value={wednesday.exegeticalSubject}
              onChange={(e) => updateWednesday('exegeticalSubject', e.target.value)}
              placeholder="Ej. Pablo exhorta a los creyentes de Filipos..."
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Complemento exegético (¿Qué afirma sobre ese sujeto?)
            </label>
            <input
              type="text"
              value={wednesday.exegeticalComplement}
              onChange={(e) => updateWednesday('exegeticalComplement', e.target.value)}
              placeholder="Ej. a vivir en unidad humilde siguiendo la mente de Cristo..."
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Oración de Idea Exegética (síntesis final del miércoles)
            </label>
            <FieldAuditTrigger
              sermon={sermon}
              stageId={3}
              fieldKey="wednesday.exegeticalIdea"
              fieldLabel="X4. Idea Exegética principal"
              fieldGuidance="Evalúa que la Idea Exegética sea una única oración gramatical (Sujeto + Complemento) fiel a la intención del autor original para su audiencia original (aún en tiempo pasado/histórico, sin saltar todavía al hoy)."
              fieldValue={
                wednesday.exegeticalIdea.trim() ||
                [wednesday.exegeticalSubject, wednesday.exegeticalComplement]
                  .filter(Boolean)
                  .join(' ')
              }
              extraContext={`Sujeto exegético: ${wednesday.exegeticalSubject}\nComplemento exegético: ${wednesday.exegeticalComplement}`}
            />
          </div>
          <textarea
            rows={3}
            value={wednesday.exegeticalIdea}
            onChange={(e) => updateWednesday('exegeticalIdea', e.target.value)}
            placeholder="Oración completa y precisa de la idea exegética..."
            className="w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] px-4 py-3 text-base font-medium leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          />
          <FieldAuditPanel
            sermonId={sermon.id}
            fieldKey="wednesday.exegeticalIdea"
            onApplySuggestion={(text) => updateWednesday('exegeticalIdea', text)}
          />
        </div>
      </section>
    </div>
  );
}
