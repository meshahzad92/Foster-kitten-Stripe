/**
 * File: errors.ts
 * Path: src/features/patient-records/types
 */

export interface PatientRecordError extends Error {
  details?: unknown;
}