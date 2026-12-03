import {createContext, useCallback, useContext, useState} from 'react';
import {AuditFieldRequest, AuditResult} from '../types/audit';

interface AuditContextValue {
  getResult: (sermonId: string, fieldKey: string) => AuditResult | undefined;
  getError: (sermonId: string, fieldKey: string) => string | undefined;
  isLoading: (sermonId: string, fieldKey: string) => boolean;
  runAudit: (req: AuditFieldRequest) => Promise<void>;
  clearAudit: (sermonId: string, fieldKey: string) => void;
}

const AuditContext = createContext<AuditContextValue | null>(null);

function makeCacheKey(sermonId: string, fieldKey: string): string {
  return `${sermonId}::${fieldKey}`;
}

export function AuditProvider({children}: {children: React.ReactNode}) {
  const [results, setResults] = useState<Record<string, AuditResult>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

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
      const response = await fetch('/api/audit-field', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({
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
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = (
        isJson ? await response.json().catch(() => ({})) : {}
      ) as Partial<AuditResult> & {error?: string};

      if (response.redirected || response.status === 401 || response.status === 403) {
        if (data.error) {
          throw new Error(data.error);
        }
        throw new Error(
          'Tu sesión en la app instalada necesita verificarse. Abre la app un momento en el navegador para iniciar sesión y vuelve a intentarlo.',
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
              `El servidor de auditoría no está activo en ${currentHost || 'esta dirección'} (HTTP ${response.status}). Si instalaste esta app desde una vista estática o un enlace compartido antiguo/inactivo, desinstala este acceso directo e instálala desde la URL activa de desarrollo o republica la app con servidor Node activo.`,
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
          `No se pudo completar la auditoría en este momento (HTTP ${response.status}). Si usas la app instalada, abre un momento el navegador para actualizar sesión y versión.`,
        );
      }

      if (!isJson || !data.verdict) {
        throw new Error(
          'El servidor devolvió una respuesta inesperada. Si estás usando la app instalada, ábrela en el navegador para actualizar tu sesión.',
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
      value={{getResult, getError, isLoading, runAudit, clearAudit}}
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
