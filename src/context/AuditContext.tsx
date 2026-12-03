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

      const data = (await response.json().catch(() => ({}))) as Partial<AuditResult> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          data.error || 'No se pudo completar la auditoría en este momento.',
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
      const message =
        err instanceof Error
          ? err.message
          : 'Error de conexión al auditar este campo.';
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
