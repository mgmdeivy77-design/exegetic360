import {createContext, useCallback, useContext, useState} from 'react';
import {AuditFieldRequest, AuditResult, CoherenceAuditResult} from '../types/audit';
import {SermonProject} from '../types/sermon';

interface AuditContextValue {
  getResult: (sermonId: string, fieldKey: string) => AuditResult | undefined;
  getError: (sermonId: string, fieldKey: string) => string | undefined;
  isLoading: (sermonId: string, fieldKey: string) => boolean;
  runAudit: (req: AuditFieldRequest) => Promise<void>;
  clearAudit: (sermonId: string, fieldKey: string) => void;
  getCoherenceResult: (sermonId: string) => CoherenceAuditResult | undefined;
  getCoherenceError: (sermonId: string) => string | undefined;
  isCoherenceLoading: (sermonId: string) => boolean;
  runCoherenceAudit: (sermon: SermonProject) => Promise<void>;
  clearCoherenceAudit: (sermonId: string) => void;
}

const AuditContext = createContext<AuditContextValue | null>(null);

function makeCacheKey(sermonId: string, fieldKey: string): string {
  return `${sermonId}::${fieldKey}`;
}

export function AuditProvider({children}: {children: React.ReactNode}) {
  const [results, setResults] = useState<Record<string, AuditResult>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [coherenceResults, setCoherenceResults] = useState<Record<string, CoherenceAuditResult>>({});
  const [coherenceErrors, setCoherenceErrors] = useState<Record<string, string>>({});
  const [coherenceLoadingMap, setCoherenceLoadingMap] = useState<Record<string, boolean>>({});

  const getResult = useCallback(
    (sermonId: string, fieldKey: string) => results[makeCacheKey(sermonId, fieldKey)],
    [results],
  );

  const getError = useCallback(
    (sermonId: string, fieldKey: string) => errors[makeCacheKey(sermonId, fieldKey)],
    [errors],
  );

  const isLoading = useCallback(
    (sermonId: string, fieldKey: string) => Boolean(loadingMap[makeCacheKey(sermonId, fieldKey)]),
    [loadingMap],
  );

  const clearAudit = useCallback((sermonId: string, fieldKey: string) => {
    const key = makeCacheKey(sermonId, fieldKey);
    setResults((prev) => {
      if (!(key in prev)) return prev;
      const next = {...prev};
      delete next[key];
      return next;
    });
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = {...prev};
      delete next[key];
      return next;
    });
  }, []);

  const getCoherenceResult = useCallback(
    (sermonId: string) => coherenceResults[sermonId],
    [coherenceResults],
  );

  const getCoherenceError = useCallback(
    (sermonId: string) => coherenceErrors[sermonId],
    [coherenceErrors],
  );

  const isCoherenceLoading = useCallback(
    (sermonId: string) => Boolean(coherenceLoadingMap[sermonId]),
    [coherenceLoadingMap],
  );

  const clearCoherenceAudit = useCallback((sermonId: string) => {
    setCoherenceResults((prev) => {
      if (!(sermonId in prev)) return prev;
      const next = {...prev};
      delete next[sermonId];
      return next;
    });
    setCoherenceErrors((prev) => {
      if (!(sermonId in prev)) return prev;
      const next = {...prev};
      delete next[sermonId];
      return next;
    });
  }, []);

  const runCoherenceAudit = useCallback(async (sermon: SermonProject) => {
    if (!sermon.friday.homileticIdea.trim() && sermon.friday.points.every((p) => !p.title.trim())) {
      setCoherenceErrors((prev) => ({
        ...prev,
        [sermon.id]: 'Redacta primero la Idea Homilética o al menos un punto en Viernes antes de auditar la coherencia integral.',
      }));
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setCoherenceErrors((prev) => ({
        ...prev,
        [sermon.id]: 'Sin conexión a internet. La auditoría cruzada con IA requiere conexión.',
      }));
      return;
    }

    setCoherenceLoadingMap((prev) => ({...prev, [sermon.id]: true}));
    setCoherenceErrors((prev) => {
      const next = {...prev};
      delete next[sermon.id];
      return next;
    });

    try {
      const payload = JSON.stringify({
        title: sermon.title,
        biblicalBook: sermon.biblicalBook,
        passage: sermon.passage,
        passageText: sermon.passageText,
        exegeticalIdea: sermon.wednesday.exegeticalIdea,
        tuesdayBlocks: sermon.tuesday.blocks
          .map((b, i) => `Bloque ${i + 1} (${b.verses}): ${b.summary || b.clause}`)
          .join('\n'),
        thursdayPoints: sermon.thursday.points
          .map((p, i) => `${i + 1}. ${p.exegeticalPoint} -> Aplicación: ${p.appliedSummary || p.apply}`)
          .join('\n'),
        homileticIdea: sermon.friday.homileticIdea,
        sermonPurpose: sermon.friday.sermonPurpose,
        plotType: sermon.friday.plotType,
        fridayPoints: sermon.friday.points
          .map(
            (p, i) =>
              `Punto ${i + 1}: ${p.title}\nSubpuntos: ${p.subpoints}\nVersículos: ${p.supportingVerses}\nManuscrito: ${p.manuscriptBody}`,
          )
          .join('\n\n'),
        saturdayIntro: `${sermon.saturday.introductionHook}\n${sermon.saturday.introductionNeedAndBridge}`.trim(),
        saturdayConclusion: `${sermon.saturday.conclusionSummary}\n${sermon.saturday.conclusionCall}`.trim(),
      });

      const sendReq = () =>
        fetch('/api/audit-coherence', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          credentials: 'same-origin',
          cache: 'no-store',
          body: payload,
        });

      let response = await sendReq();
      let contentType = response.headers.get('content-type') || '';
      let isJson = contentType.includes('application/json');
      let nonJsonText = '';

      if (!isJson) {
        nonJsonText = await response.text().catch(() => '');
        if (nonJsonText.includes('Starting Server')) {
          await new Promise((resolve) => window.setTimeout(resolve, 2500));
          response = await sendReq();
          contentType = response.headers.get('content-type') || '';
          isJson = contentType.includes('application/json');
        }
      }

      const data = (
        isJson ? await response.json().catch(() => ({})) : {}
      ) as Partial<CoherenceAuditResult> & {error?: string};

      if (response.redirected || response.status === 401 || response.status === 403) {
        if (data.error) {
          throw new Error(data.error);
        }
        throw new Error(
          'Tu sesión necesita verificarse. Recarga la página o ábrela en una pestaña nueva del navegador e inténtalo de nuevo.',
        );
      }

      if (!response.ok) {
        if (data.error) {
          throw new Error(data.error);
        }
        if (response.status === 404 || response.status === 405) {
          let backendAlive = false;
          try {
            const healthRes = await fetch('/api/health', {
              method: 'GET',
              credentials: 'same-origin',
              cache: 'no-store',
            });
            backendAlive = healthRes.ok;
          } catch {
            backendAlive = false;
          }

          const currentHost = typeof window !== 'undefined' ? window.location.host : '';
          if (!backendAlive) {
            throw new Error(
              `El servidor de auditoría no respondió en ${currentHost || 'esta dirección'} (HTTP ${response.status}). Verifica que las funciones API estén desplegadas y recarga la aplicación.`,
            );
          }
          throw new Error(
            `La ruta de auditoría cruzada devolvió HTTP ${response.status} en ${currentHost || 'esta dirección'}. Recarga la página completamente e inténtalo de nuevo.`,
          );
        }
        if (response.status === 413) {
          throw new Error(
            'El contenido del sermón supera el tamaño máximo permitido para una auditoría cruzada.',
          );
        }
        throw new Error(
          `No se pudo completar la auditoría cruzada (HTTP ${response.status}).`,
        );
      }
      if (!isJson || !data.overallVerdict) {
        if (nonJsonText.includes('Starting Server')) {
          throw new Error(
            'El servidor se está iniciando en este momento. Espera unos segundos y vuelve a intentarlo.',
          );
        }
        throw new Error('El servidor devolvió una respuesta inesperada. Inténtalo de nuevo.');
      }

      setCoherenceResults((prev) => ({
        ...prev,
        [sermon.id]: {
          overallVerdict:
            data.overallVerdict === 'coherente' ||
            data.overallVerdict === 'ajustes_menores' ||
            data.overallVerdict === 'revisar_fidelidad'
              ? data.overallVerdict
              : 'ajustes_menores',
          scoreLabel: data.scoreLabel || 'Auditoría completada',
          summary: data.summary || '',
          exegeticalAlignment: data.exegeticalAlignment || '',
          coveredBlocks: Array.isArray(data.coveredBlocks) ? data.coveredBlocks : [],
          gapsOrDrift: Array.isArray(data.gapsOrDrift) ? data.gapsOrDrift : [],
          actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
        },
      }));
    } catch (err: unknown) {
      let msg = 'Error de conexión al auditar la coherencia integral.';
      if (err instanceof TypeError) {
        msg =
          'No se pudo contactar al servidor desde la app instalada. Ábrela en el navegador o recarga e inténtalo de nuevo.';
      } else if (err instanceof Error && err.message) {
        msg = err.message;
      }
      setCoherenceErrors((prev) => ({...prev, [sermon.id]: msg}));
    } finally {
      setCoherenceLoadingMap((prev) => ({...prev, [sermon.id]: false}));
    }
  }, []);

  const runAudit = useCallback(async (req: AuditFieldRequest) => {
    const key = makeCacheKey(req.sermon.id, req.fieldKey);
    const trimmed = req.fieldValue.trim();

    if (!trimmed) {
      setErrors((prev) => ({
        ...prev,
        [key]: 'Escribe primero un borrador en este espacio para poder auditarlo.',
      }));
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrors((prev) => ({
        ...prev,
        [key]: 'Sin conexión a internet. La auditoría con IA requiere conexión, pero puedes seguir escribiendo sin conexión.',
      }));
      return;
    }

    setLoadingMap((prev) => ({...prev, [key]: true}));
    setErrors((prev) => {
      const next = {...prev};
      delete next[key];
      return next;
    });

    try {
      const payloadBody = JSON.stringify({
        stageId: req.stageId,
        fieldKey: req.fieldKey,
        fieldLabel: req.fieldLabel,
        fieldGuidance: req.fieldGuidance || '',
        fieldValue: trimmed,
        allowApply: Boolean(req.allowApply),
        context: {
          title: req.sermon.title,
          seriesName: req.sermon.seriesName,
          biblicalBook: req.sermon.biblicalBook,
          passage: req.sermon.passage,
          passageText: req.sermon.passageText,
          exegeticalIdea: req.sermon.wednesday.exegeticalIdea,
          homileticIdea: req.sermon.friday.homileticIdea,
          sermonPurpose: req.sermon.friday.sermonPurpose,
          extraContext: req.extraContext || '',
        },
      });

      const sendAuditRequest = () =>
        fetch('/api/audit-field', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          credentials: 'same-origin',
          cache: 'no-store',
          body: payloadBody,
        });

      let response = await sendAuditRequest();
      let contentType = response.headers.get('content-type') || '';
      let isJson = contentType.includes('application/json');
      let nonJsonText = '';

      if (!isJson) {
        nonJsonText = await response.text().catch(() => '');
        if (nonJsonText.includes('Starting Server')) {
          await new Promise((resolve) => window.setTimeout(resolve, 2500));
          response = await sendAuditRequest();
          contentType = response.headers.get('content-type') || '';
          isJson = contentType.includes('application/json');
          if (!isJson) {
            nonJsonText = await response.text().catch(() => '');
          }
        }
      }

      const data = (
        isJson ? await response.json().catch(() => ({})) : {}
      ) as Partial<AuditResult> & {error?: string};

      if (response.redirected || response.status === 401 || response.status === 403) {
        if (data.error) {
          throw new Error(data.error);
        }
        throw new Error(
          'Tu sesión necesita verificarse. Recarga la página o ábrela en una pestaña nueva del navegador e inténtalo de nuevo.',
        );
      }

      if (!response.ok) {
        if (data.error) {
          throw new Error(data.error);
        }
        if (response.status === 404 || response.status === 405) {
          let backendAlive = false;
          try {
            const healthRes = await fetch('/api/health', {
              method: 'GET',
              credentials: 'same-origin',
              cache: 'no-store',
            });
            backendAlive = healthRes.ok;
          } catch {
            backendAlive = false;
          }

          const currentHost =
            typeof window !== 'undefined' ? window.location.host : '';
          if (!backendAlive) {
            throw new Error(
              `El servidor de auditoría no está disponible en ${currentHost || 'esta dirección'} (HTTP ${response.status}). Verifica que las funciones /api estén desplegadas y recarga la aplicación.`,
            );
          }

          throw new Error(
            `La ruta de auditoría devolvió HTTP ${response.status} en ${currentHost || 'esta dirección'}. Recarga la página completamente para actualizar el servidor.`,
          );
        }
        if (response.status === 413) {
          throw new Error(
            'El texto enviado es demasiado extenso para auditarse en una sola solicitud.',
          );
        }
        throw new Error(
          `No se pudo completar la auditoría en este momento (HTTP ${response.status}). Inténtalo de nuevo en unos segundos.`,
        );
      }

      if (!isJson || !data.verdict) {
        if (nonJsonText.includes('Starting Server')) {
          throw new Error(
            'El servidor se está iniciando o reiniciando en este momento. Espera unos segundos y vuelve a pulsar Auditar IA.',
          );
        }
        if (nonJsonText.includes('Cookie check')) {
          throw new Error(
            'El navegador necesita validar las cookies de sesión. Abre la app en una pestaña directa o recarga la página.',
          );
        }
        throw new Error(
          'El servidor devolvió una respuesta inesperada. Recarga la página e inténtalo de nuevo.',
        );
      }

      setResults((prev) => ({
        ...prev,
        [key]: {
          verdict:
            data.verdict === 'aprobado' ||
            data.verdict === 'mejorable' ||
            data.verdict === 'revisar_fidelidad'
              ? data.verdict
              : 'mejorable',
          scoreLabel: data.scoreLabel || 'Auditoría completada',
          summary: data.summary || '',
          strengths: Array.isArray(data.strengths) ? data.strengths : [],
          improvements: Array.isArray(data.improvements) ? data.improvements : [],
          suggestedRevision: data.suggestedRevision || '',
        },
      }));
    } catch (err: unknown) {
      let message = 'Error de conexión al auditar este campo.';
      if (err instanceof TypeError) {
        message =
          'No se pudo contactar al servidor desde la app instalada (posible sesión vencida o bloqueo de red). Ábrela un momento en el navegador e inténtalo de nuevo.';
      } else if (err instanceof Error && err.message) {
        message = err.message;
      }
      setErrors((prev) => ({...prev, [key]: message}));
    } finally {
      setLoadingMap((prev) => ({...prev, [key]: false}));
    }
  }, []);

  return (
    <AuditContext.Provider
      value={{
        getResult,
        getError,
        isLoading,
        runAudit,
        clearAudit,
        getCoherenceResult,
        getCoherenceError,
        isCoherenceLoading,
        runCoherenceAudit,
        clearCoherenceAudit,
      }}
    >
      {children}
    </AuditContext.Provider>
  );
}

export function useFieldAudit() {
  const ctx = useContext(AuditContext);
  if (!ctx) {
    throw new Error('useFieldAudit debe usarse dentro de AuditProvider.');
  }
  return ctx;
}
