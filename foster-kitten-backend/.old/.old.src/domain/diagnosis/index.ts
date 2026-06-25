/**
 * File: index.ts
 * Path: src/domain/diagnosis
 * 
 * Main barrel file for the diagnosis domain
 */

// Export main types
export * from './types';

// Export constants from the refactored structure
export * from '@/domain/diagnosis/constants';

// Export SNOMED mappings and types
export * from './snomed';
export * from './snomed-types';

// Export error types and functions
export {
  DiagnosisError,
  DiagnosisErrorCodes,
  createDiagnosisError
} from './errors';

// Export validation functions
export {
  validateDiagnosis,
  validateNewDiagnosisData,
  isDiagnosisValidForPatient
} from './validation';

// Export helper functions
export function createDiagnosisId(id: string): import('./types').DiagnosisId {
  return id as import('./types').DiagnosisId;
}