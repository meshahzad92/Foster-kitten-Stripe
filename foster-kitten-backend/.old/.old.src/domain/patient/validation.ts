/**
 * File: validation.ts
 * Path: src/domain/patient
 */

// src/domain/patient/validation.ts
import { PatientError } from "./errors";
import { PatientProfile } from "./profile";
import { PatientStatus } from "./status";

export function isPatientProfile(value: unknown): value is PatientProfile {
  if (!value || typeof value !== 'object') return false;
  
  const profile = value as Partial<PatientProfile>;
  return (
    typeof profile.id === 'string' &&
    typeof profile.name === 'string' &&
    profile.name.length > 0 &&
    typeof profile.dateOfBirth === 'string' &&
    typeof profile.intake?.date === 'string' &&
    typeof profile.intake?.initialAssessment?.sex === 'string' &&
    ['male', 'female', 'unknown'].includes(profile.intake?.initialAssessment?.sex || '') &&
    typeof profile.status === 'string' &&
    ['active', 'completed', 'archived'].includes(profile.status)
  );
}

export function validatePatientProfile(profile: Partial<PatientProfile>): asserts profile is PatientProfile {
  if (!profile.id) throw new PatientError('Patient ID is required', 'INVALID_ID');
  if (!profile.name) throw new PatientError('Patient name is required', 'INVALID_NAME');
  if (!profile.dateOfBirth) throw new PatientError('Date of birth is required', 'INVALID_DOB');
  if (!profile.intake?.date) throw new PatientError('Intake date is required', 'INVALID_INTAKE');
  if (!profile.intake?.initialAssessment?.sex) {
    throw new PatientError('Sex must be specified', 'INVALID_SEX');
  }
  if (!profile.status) throw new PatientError('Status is required', 'INVALID_STATUS');
  
  // Validate discharge data if status is not active
  if (profile.status !== PatientStatus.ACTIVE && !profile.discharge?.date) {
    throw new PatientError('Discharge date is required for non-active patients', 'INVALID_DISCHARGE');
  }
}