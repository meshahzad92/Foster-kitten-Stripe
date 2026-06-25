/**
 * File: patient.ts
 * Path: src/types/core
 */

// MODIFIED: src/types/core/patient.ts
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { 
  PatientProfile,
  PatientId,
  Sex,
  PatientStatus,
  DischargeReason,
  //PhotoMetadata,
  Weight
} from '@/domain/patient';

// Import the constants from the new location
//import { PHOTO_DIMENSIONS, FILE_SIZE_LIMITS } from '@/domain/photo/constants';

// Re-export the constants if they're needed by importers of this file
//export { PHOTO_DIMENSIONS, FILE_SIZE_LIMITS };

// Export only the new types
export type {
  PatientProfile as Patient,
  PatientId,
  Sex as PatientSex,
  PatientStatus,
  DischargeReason,
  //PhotoMetadata,
  Weight,
  ISO8601Date
};