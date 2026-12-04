import {SermonProject, StageId} from './sermon';

export type AuditVerdict = 'aprobado' | 'mejorable' | 'revisar_fidelidad';

export interface AuditResult {
  verdict: AuditVerdict;
  scoreLabel: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  suggestedRevision: string;
}

export interface AuditFieldRequest {
  sermon: SermonProject;
  stageId: StageId;
  fieldKey: string;
  fieldLabel: string;
  fieldGuidance?: string;
  fieldValue: string;
  allowApply?: boolean;
  extraContext?: string;
}

export type CoherenceVerdict = 'coherente' | 'ajustes_menores' | 'revisar_fidelidad';

export interface CoherenceAuditResult {
  overallVerdict: CoherenceVerdict;
  scoreLabel: string;
  summary: string;
  exegeticalAlignment: string;
  coveredBlocks: string[];
  gapsOrDrift: string[];
  actionItems: string[];
}
