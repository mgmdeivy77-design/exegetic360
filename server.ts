import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

const STAGE_DISCIPLINE_GUIDES: Record<number, string> = {
  0: 'Etapa 0 — Preparación previa (Fundamento de la serie): Evalúa lectura panorámica, trasfondo histórico-literario confiable, líneas maestras del libro completo y división lógica de perícopas.',
  1: 'Etapa 1 — Lunes (Exégesis · Contexto): ¿Qué significaba en su contexto original? Verifica coherencia con el contexto inmediato anterior y posterior, observaciones gramaticales/textuales fieles, aportación al argumento del libro y rigor histórico-cultural.',
  2: 'Etapa 2 — Martes (Exégesis · Estructura): Evalúa sensibilidad al género literario, relaciones lógicas/sintácticas (conectores, cláusulas principales, quiasmos) y fidelidad de los bloques de pensamiento al flujo del texto.',
  3: 'Etapa 3 — Miércoles (Exégesis · Contenido): Evalúa semántica contextual de palabras clave (sin falacias etimológicas), claridad didáctica sin tecnicismos vacíos, diálogo sobrio con comentarios y precisión de la Idea Exegética (sujeto + complemento fieles al autor original).',
  4: 'Etapa 4 — Jueves (Hermenéutica · Significado): ¿Qué significa hoy? Evalúa el puente hermenéutico (Explicar, Probar, Aplicar), evitando moralismo o alegorizaciones arbitrarias, manteniendo la óptica de la gracia del Evangelio y aplicación concreta.',
  5: 'Etapa 5 — Viernes (Homilética · Bosquejo): Evalúa que la Idea Homilética conserve fielmente la verdad de la Idea Exegética en lenguaje memorable, que el propósito apunte a transformación espiritual concreta y que la trama/puntos fluyan del texto bíblico.',
  6: 'Etapa 6 — Sábado (Homilética · Manuscrito): Evalúa calidad oral y pastoral: gancho realista, puente fiel hacia el texto, desarrollo expositivo claro, ilustraciones pertinentes que iluminen la verdad del texto, transiciones fluidas y conclusión cristocéntrica.',
  7: 'Etapa 7 — Domingo (Predicación · Sermón): Evalúa preparación espiritual, oración alineada al mensaje del pasaje y reflexión pastoral humilde y constructiva.',
};

interface AuditContextPayload {
  title?: unknown;
  seriesName?: unknown;
  biblicalBook?: unknown;
  passage?: unknown;
  passageText?: unknown;
  exegeticalIdea?: unknown;
  homileticIdea?: unknown;
  sermonPurpose?: unknown;
  extraContext?: unknown;
}

interface AuditRequestBody {
  stageId?: unknown;
  fieldKey?: unknown;
  fieldLabel?: unknown;
  fieldGuidance?: unknown;
  fieldValue?: unknown;
  allowApply?: unknown;
  context?: AuditContextPayload;
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? Number((error as {status?: unknown}).status)
          : 0;
      const isRetryable = status === 429 || status === 503 || status === 500 || status === 0;
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 500 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function parseApiError(error: unknown): {status: number; message: string} {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'Error inesperado al consultar el servicio de IA.';

  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as {status?: unknown}).status)
      : 500;

  if (
    status === 400 ||
    status === 403 ||
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 422,
      message:
        'La clave GEMINI_API_KEY configurada no es válida o no tiene permisos. Verifica tu clave en Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Se alcanzó temporalmente el límite de solicitudes de Gemini. Espera unos segundos e inténtalo de nuevo.',
    };
  }
  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 500,
      message: `El modelo configurado (${PRIMARY_MODEL}) no estuvo disponible en este momento.`,
    };
  }
  if (status === 503 || status === 502 || status === 504 || rawMessage.includes('UNAVAILABLE')) {
    return {
      status: 500,
      message:
        'El servicio de IA tiene alta demanda temporal en este momento. Espera unos segundos e inténtalo nuevamente.',
    };
  }
  const safeStatus =
    status >= 400 &&
    status < 600 &&
    status !== 403 &&
    status !== 502 &&
    status !== 503 &&
    status !== 504
      ? status
      : 500;
  return {
    status: safeStatus,
    message: 'No se pudo completar la auditoría con IA en este momento. Inténtalo de nuevo.',
  };
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.post('/api/audit-field', async (req, res) => {
    const body = (req.body ?? {}) as AuditRequestBody;

    const stageId =
      typeof body.stageId === 'number' &&
      Number.isInteger(body.stageId) &&
      body.stageId >= 0 &&
      body.stageId <= 7
        ? body.stageId
        : null;
    const fieldKey = clampString(body.fieldKey, 120);
    const fieldLabel = clampString(body.fieldLabel, 220);
    const fieldGuidance = clampString(body.fieldGuidance, 600);
    const fieldValue = clampString(body.fieldValue, 12000);
    const allowApply = Boolean(body.allowApply);

    if (stageId === null || !fieldKey || !fieldLabel || !fieldValue) {
      res.status(400).json({
        error: 'Faltan datos obligatorios o el campo está vacío para auditar.',
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'No se detectó GEMINI_API_KEY en el servidor. Configura tu clave en el panel Settings > Secrets para activar la auditoría IA.',
      });
      return;
    }

    const ctx = (body.context && typeof body.context === 'object' ? body.context : {}) as AuditContextPayload;
    const sermonTitle = clampString(ctx.title, 200);
    const seriesName = clampString(ctx.seriesName, 200);
    const biblicalBook = clampString(ctx.biblicalBook, 120);
    const passage = clampString(ctx.passage, 160);
    const passageText = clampString(ctx.passageText, 5000);
    const exegeticalIdea = clampString(ctx.exegeticalIdea, 1200);
    const homileticIdea = clampString(ctx.homileticIdea, 1200);
    const sermonPurpose = clampString(ctx.sermonPurpose, 1000);
    const extraContext = clampString(ctx.extraContext, 2000);

    const systemInstruction = `Eres un asesor de exégesis bíblica, hermenéutica y homilética expositiva (metodología semanal de Exegética.net).
Tu misión es auditar el borrador escrito por el predicador en un área específica para ayudarle a construir un sermón de alta calidad, pastoralmente claro y estrictamente fiel a las Escrituras.

PRINCIPIOS INQUEBRANTABLES DE RIGOR Y NO ALUCINACIÓN:
1. PROHIBIDO INVENTAR O ALUCINAR:
   - Nunca inventes citas bíblicas, textos de versículos, términos griegos/hebreos, fechas históricas, nombres de autores/comentarios ni costumbres culturales si no estás 100% seguro de su exactitud factual.
   - Si el predicador no incluyó el texto bíblico en el campo de pasaje o faltan datos del libro, NO supongas ni reconstruyas versículos de memoria con riesgo de error; indícale con claridad qué debe verificar directamente en su Biblia.
   - Si el borrador menciona datos históricos, léxicos o citas externas que requieren comprobación, recomienda verificarlos en léxicos o comentarios exegéticos confiables en lugar de confirmarlos a ciegas.
   - Si el borrador ya es correcto y fiel al texto, apruébalo con sobriedad sin inventar fallos artificiales.

2. EXÉGESIS Y HERMENÉUTICA BÍBLICA OBJETIVA (MÉTODO GRAMÁTICO-HISTÓRICO):
   - Intención autorial objetiva: El significado legítimo de un pasaje es único y objetivo: lo que el autor humano inspirado comunicó a sus destinatarios originales mediante su gramática, sintaxis, género literario y contexto histórico. Rechaza lecturas subjetivistas ("lo que este texto significa para mí") o alegorizaciones sin fundamento textual.
   - Distinción estricta entre etapas:
     * Etapas 1–3 (Exégesis · entonces y allá): Evalúa lo que el texto significó en su contexto original. Advierte si el predicador salta prematuramente a sermonear o aplicar al presente antes de terminar la exégesis.
     * En estudio léxico (Etapa 3), rechaza la falacia etimológica (definir palabras por su raíz aislada o analogías modernas como "dunamis = dinamita") y la transferencia ilegítima de totalidad (importar todos los sentidos posibles de un diccionario a un solo versículo). El sentido lo define el contexto inmediato.
     * Etapa 4 (Hermenéutica · aquí y ahora): Verifica que la aplicación brote de principios teológicos legítimamente demostrados del texto y bajo la óptica de la gracia del Evangelio (evitando moralismo legalista, textos-pretexto o promesas fuera de su contexto pactal).
     * Etapas 5–6 (Homilética): Verifica que la Idea Homilética y los puntos del sermón mantengan fidelidad estricta a la Idea Exegética sin añadir doctrinas ajenas al pasaje.

3. FORMATO DE RESPUESTA:
   - Responde SIEMPRE en español claro, sobrio, respetuoso y concreto.
   - Mantén la respuesta concisa y accionable (máximo 2–3 oraciones en "summary", 1–2 puntos en "strengths" y 0–3 puntos en "improvements").
   - ${
      allowApply
        ? 'Incluye "suggestedRevision" SOLO cuando puedas ofrecer una redacción mejorada que se apoye exclusivamente en el texto bíblico y datos provistos por el usuario, sin inventar hechos históricos ni versículos no verificados. Si el borrador ya está "aprobado" o faltan datos objetivos que solo el predicador debe consultar en su Biblia, deja "suggestedRevision" como cadena vacía "".'
        : 'Deja "suggestedRevision" como cadena vacía "" porque este espacio evalúa múltiples subcampos o notas de conjunto.'
    }`;

    const userPrompt = [
      `ETAPA ACTUAL: ${STAGE_DISCIPLINE_GUIDES[stageId]}`,
      `CAMPO A AUDITAR (${fieldKey}): ${fieldLabel}`,
      fieldGuidance ? `CRITERIO DEL CAMPO: ${fieldGuidance}` : '',
      '',
      'CONTEXTO DEL SERMÓN (usa solo estos datos como base verificada del proyecto):',
      sermonTitle ? `- Título provisional: ${sermonTitle}` : '- Título provisional: (no especificado)',
      seriesName ? `- Serie: ${seriesName}` : '',
      biblicalBook ? `- Libro bíblico: ${biblicalBook}` : '- Libro bíblico: (no especificado)',
      passage ? `- Pasaje / Perícopa: ${passage}` : '- Pasaje / Perícopa: (no especificado)',
      passageText
        ? `- Texto bíblico pegado por el predicador:\n"""\n${passageText}\n"""`
        : '- Texto bíblico pegado: (NO PROPORCIONADO AÚN — no inventes ni cites de memoria versículos no verificados)',
      exegeticalIdea ? `- Idea Exegética actual: ${exegeticalIdea}` : '',
      homileticIdea ? `- Idea Homilética actual: ${homileticIdea}` : '',
      sermonPurpose ? `- Propósito del sermón actual: ${sermonPurpose}` : '',
      extraContext ? `- Contexto adicional del elemento:\n${extraContext}` : '',
      '',
      'CONTENIDO ESCRITO POR EL PREDICADOR PARA AUDITAR:',
      `"""\n${fieldValue}\n"""`,
    ]
      .filter(Boolean)
      .join('\n');

    const auditSchema = {
      type: Type.OBJECT,
      properties: {
        verdict: {
          type: Type.STRING,
          enum: ['aprobado', 'mejorable', 'revisar_fidelidad'],
          description:
            'aprobado si es fiel y sólido; mejorable si es fiel pero puede ser más claro o específico; revisar_fidelidad si se aparta del texto o tiene riesgo hermenéutico/teológico.',
        },
        scoreLabel: {
          type: Type.STRING,
          description: 'Etiqueta corta de 2 a 4 palabras sobre el estado del borrador.',
        },
        summary: {
          type: Type.STRING,
          description: 'Diagnóstico breve de 2 a 3 oraciones sobre fidelidad bíblica y calidad.',
        },
        strengths: {
          type: Type.ARRAY,
          items: {type: Type.STRING},
          description: '1 o 2 aciertos concretos del borrador.',
        },
        improvements: {
          type: Type.ARRAY,
          items: {type: Type.STRING},
          description: 'Hasta 3 sugerencias prácticas de mejora.',
        },
        suggestedRevision: {
          type: Type.STRING,
          description: 'Propuesta redactada de mejora si aplica, o cadena vacía.',
        },
      },
      required: [
        'verdict',
        'scoreLabel',
        'summary',
        'strengths',
        'improvements',
        'suggestedRevision',
      ],
    };

    const callAuditModel = (model: string) =>
      ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          ...(model === PRIMARY_MODEL
            ? {thinkingConfig: {thinkingLevel: ThinkingLevel.MEDIUM}}
            : {}),
          responseMimeType: 'application/json',
          responseSchema: auditSchema,
        },
      });

    try {
      let response;
      try {
        response = await generateWithRetry(() => callAuditModel(PRIMARY_MODEL), 1);
      } catch (primaryErr: unknown) {
        const primaryStatus =
          typeof primaryErr === 'object' && primaryErr !== null && 'status' in primaryErr
            ? Number((primaryErr as {status?: unknown}).status)
            : 0;
        const canFallback =
          primaryStatus === 503 ||
          primaryStatus === 500 ||
          primaryStatus === 429 ||
          primaryStatus === 404 ||
          primaryStatus === 0;
        if (!canFallback) {
          throw primaryErr;
        }
        console.warn(
          `[audit-field fallback] ${PRIMARY_MODEL} status=${primaryStatus}, trying ${FALLBACK_MODEL}`,
        );
        response = await callAuditModel(FALLBACK_MODEL);
      }

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(500).json({
          error: 'La IA devolvió una respuesta vacía. Inténtalo nuevamente.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        verdict?: string;
        scoreLabel?: string;
        summary?: string;
        strengths?: unknown;
        improvements?: unknown;
        suggestedRevision?: unknown;
      };

      const verdict =
        parsed.verdict === 'aprobado' ||
        parsed.verdict === 'mejorable' ||
        parsed.verdict === 'revisar_fidelidad'
          ? parsed.verdict
          : 'mejorable';

      res.json({
        verdict,
        scoreLabel:
          typeof parsed.scoreLabel === 'string' && parsed.scoreLabel.trim()
            ? parsed.scoreLabel.trim()
            : 'Revisión completada',
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim()
            : 'Se revisó el contenido en relación con el pasaje bíblico y la etapa actual.',
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 3)
          : [],
        improvements: Array.isArray(parsed.improvements)
          ? parsed.improvements.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 3)
          : [],
        suggestedRevision:
          allowApply && typeof parsed.suggestedRevision === 'string'
            ? parsed.suggestedRevision.trim()
            : '',
      });
    } catch (error: unknown) {
      const mapped = parseApiError(error);
      console.error('[audit-field error]', mapped.status, error instanceof Error ? error.message : error);
      res.status(mapped.status).json({error: mapped.message});
    }
  });

  app.post('/api/audit-coherence', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = clampString(body.title, 240);
    const biblicalBook = clampString(body.biblicalBook, 120);
    const passage = clampString(body.passage, 160);
    const passageText = clampString(body.passageText, 6000);
    const exegeticalIdea = clampString(body.exegeticalIdea, 2000);
    const tuesdayBlocks = clampString(body.tuesdayBlocks, 3000);
    const thursdayPoints = clampString(body.thursdayPoints, 3000);
    const homileticIdea = clampString(body.homileticIdea, 2000);
    const sermonPurpose = clampString(body.sermonPurpose, 2000);
    const plotType = clampString(body.plotType, 240);
    const fridayPoints = clampString(body.fridayPoints, 8000);
    const saturdayIntro = clampString(body.saturdayIntro, 3000);
    const saturdayConclusion = clampString(body.saturdayConclusion, 3000);

    if (!homileticIdea && !fridayPoints) {
      res.status(400).json({
        error: 'Redacta primero la Idea Homilética o al menos un punto del bosquejo para auditar la coherencia integral.',
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'No se detectó GEMINI_API_KEY en el servidor. Configura tu clave en el panel Settings > Secrets para activar la auditoría IA.',
      });
      return;
    }

    const systemInstruction = `Eres un auditor experto de predicación expositiva (metodología Exegética.net).
Tu misión es realizar una AUDITORÍA CRUZADA INTEGRAL entre las etapas exegéticas/hermenéuticas (Lunes–Jueves) y el sermón homilético (Viernes–Sábado) antes de subir al púlpito.

REGLAS ESTRICTAS:
1. PROHIBIDO INVENTAR: Evalúa exclusivamente los datos provistos por el predicador. Si falta algún dato (por ejemplo, si no pegó aún el texto bíblico), adviértelo sin inventar versículos ni contenidos.
2. VERIFICA ESTOS 4 VÍNCULOS CLAVE:
   - ¿La Idea Homilética (Viernes) conserva el sujeto, complemento e intención del autor de la Idea Exegética (Miércoles)?
   - ¿Los puntos homiléticos (Viernes) cubren los bloques estructurales del pasaje (Martes) y el puente hermenéutico (Jueves), o quedó algún bloque bíblico importante sin cubrir?
   - ¿Hay algún punto, subpunto o llamado en Viernes/Sábado que introduzca moralismo, alegoría o doctrina ajena al pasaje?
   - ¿La introducción y la conclusión (Sábado) sirven directamente a la Idea Homilética sin abrir temas nuevos al cierre?
3. Responde en español claro, pastoral, conciso y accionable.`;

    const userPrompt = [
      `PROYECTO: ${title || '(sin título)'} | Libro: ${biblicalBook || '(no indicado)'} | Pasaje: ${passage || '(no indicado)'}`,
      passageText
        ? `TEXTO BÍBLICO PEGADO:\n"""\n${passageText}\n"""`
        : 'TEXTO BÍBLICO PEGADO: (no proporcionado aún)',
      tuesdayBlocks ? `BLOQUES ESTRUCTURALES (MARTES):\n${tuesdayBlocks}` : 'BLOQUES (MARTES): (sin bloques aún)',
      exegeticalIdea ? `IDEA EXEGÉTICA (MIÉRCOLES):\n${exegeticalIdea}` : 'IDEA EXEGÉTICA (MIÉRCOLES): (sin redactar aún)',
      thursdayPoints ? `PUENTE HERMENÉUTICO (JUEVES):\n${thursdayPoints}` : 'PUENTE HERMENÉUTICO (JUEVES): (sin redactar aún)',
      `TRAMA HOMILÉTICA: ${plotType || '(no especificada)'}`,
      homileticIdea ? `IDEA HOMILÉTICA (VIERNES):\n${homileticIdea}` : 'IDEA HOMILÉTICA (VIERNES): (pendiente)',
      sermonPurpose ? `PROPÓSITO DEL SERMÓN (VIERNES):\n${sermonPurpose}` : '',
      fridayPoints ? `PUNTOS Y DESARROLLO (VIERNES–SÁBADO):\n${fridayPoints}` : '',
      saturdayIntro ? `INTRODUCCIÓN (SÁBADO):\n${saturdayIntro}` : '',
      saturdayConclusion ? `CONCLUSIÓN Y LLAMADO (SÁBADO):\n${saturdayConclusion}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const coherenceSchema = {
      type: Type.OBJECT,
      properties: {
        overallVerdict: {
          type: Type.STRING,
          enum: ['coherente', 'ajustes_menores', 'revisar_fidelidad'],
        },
        scoreLabel: {type: Type.STRING},
        summary: {type: Type.STRING},
        exegeticalAlignment: {type: Type.STRING},
        coveredBlocks: {type: Type.ARRAY, items: {type: Type.STRING}},
        gapsOrDrift: {type: Type.ARRAY, items: {type: Type.STRING}},
        actionItems: {type: Type.ARRAY, items: {type: Type.STRING}},
      },
      required: [
        'overallVerdict',
        'scoreLabel',
        'summary',
        'exegeticalAlignment',
        'coveredBlocks',
        'gapsOrDrift',
        'actionItems',
      ],
    };

    const callModel = (model: string) =>
      ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          ...(model === PRIMARY_MODEL
            ? {thinkingConfig: {thinkingLevel: ThinkingLevel.MEDIUM}}
            : {}),
          responseMimeType: 'application/json',
          responseSchema: coherenceSchema,
        },
      });

    try {
      let response;
      try {
        response = await generateWithRetry(() => callModel(PRIMARY_MODEL), 1);
      } catch (primaryErr: unknown) {
        const primaryStatus =
          typeof primaryErr === 'object' && primaryErr !== null && 'status' in primaryErr
            ? Number((primaryErr as {status?: unknown}).status)
            : 0;
        const canFallback =
          primaryStatus === 503 ||
          primaryStatus === 500 ||
          primaryStatus === 429 ||
          primaryStatus === 404 ||
          primaryStatus === 0;
        if (!canFallback) throw primaryErr;
        console.warn(
          `[audit-coherence fallback] ${PRIMARY_MODEL} status=${primaryStatus}, trying ${FALLBACK_MODEL}`,
        );
        response = await callModel(FALLBACK_MODEL);
      }

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(500).json({error: 'La IA devolvió una respuesta vacía. Inténtalo nuevamente.'});
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const verdict =
        parsed.overallVerdict === 'coherente' ||
        parsed.overallVerdict === 'ajustes_menores' ||
        parsed.overallVerdict === 'revisar_fidelidad'
          ? parsed.overallVerdict
          : 'ajustes_menores';

      const toStrArray = (v: unknown) =>
        Array.isArray(v)
          ? v.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 5)
          : [];

      res.json({
        overallVerdict: verdict,
        scoreLabel:
          typeof parsed.scoreLabel === 'string' && parsed.scoreLabel.trim()
            ? parsed.scoreLabel.trim()
            : 'Auditoría integral completada',
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim()
            : 'Se evaluó la coherencia entre la exégesis y el bosquejo del sermón.',
        exegeticalAlignment:
          typeof parsed.exegeticalAlignment === 'string' ? parsed.exegeticalAlignment.trim() : '',
        coveredBlocks: toStrArray(parsed.coveredBlocks),
        gapsOrDrift: toStrArray(parsed.gapsOrDrift),
        actionItems: toStrArray(parsed.actionItems),
      });
    } catch (error: unknown) {
      const mapped = parseApiError(error);
      console.error('[audit-coherence error]', mapped.status, error instanceof Error ? error.message : error);
      res.status(mapped.status).json({error: mapped.message});
    }
  });

  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      const errObj = err as {type?: string; status?: number; message?: string};
      if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
        res.status(413).json({
          error:
            'El texto enviado supera el tamaño permitido para una sola auditoría. Reduce o divide el contenido.',
        });
        return;
      }
      if (errObj?.type === 'entity.parse.failed' || errObj?.status === 400) {
        res.status(400).json({
          error: 'Formato de solicitud inválido al enviar la auditoría.',
        });
        return;
      }
      console.error('[api middleware error]', errObj?.message || err);
      res.status(500).json({
        error: 'Error interno en el servidor de auditoría.',
      });
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : {server: httpServer},
        ws: {server: httpServer},
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Exegética server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
