/**
 * File: validation.ts
 * Path: src/features/patient-records/utils
 */

// src/features/patient-records/utils/validation.ts
import type { PatientProfile, PatientStatus } from '@/domain/patient';
import { PatientRecordError } from '../types';
import { ERROR_MESSAGES, PATIENT_RECORD_CONSTANTS, PATIENT_RECORD_ERRORS } from '../constants';
  
/**
 * Validates a patient profile
 */
export function validatePatientProfile(profile: Partial<PatientProfile>): void {
  const requiredFields = ['name', 'dateOfBirth', 'intake.date', 'intake.initialAssessment.sex'];
  
  const missingFields = requiredFields.filter(field => {
    const value = field.split('.').reduce((obj, key) => obj?.[key], profile);
    return !value;
  });

  if (missingFields.length > 0) {
    throw new PatientRecordError(
      ERROR_MESSAGES.MISSING_REQUIRED_FIELDS,
      PATIENT_RECORD_ERRORS.MISSING_REQUIRED_FIELDS,
      { missingFields }
    );
  }
  
  // Note: We no longer validate name length here since we abbreviate long names in the UI
}

/**
 * Validates a status transition
 */
export function validateStatusTransition(
  currentStatus: PatientStatus,
  newStatus: PatientStatus
): void {
  const allowedTransitions: PatientStatus[] = PATIENT_RECORD_CONSTANTS.STATUS_TRANSITIONS[currentStatus] as unknown as PatientStatus[];
  
  if (!allowedTransitions.includes(newStatus)) {
    throw new PatientRecordError(
      ERROR_MESSAGES.INVALID_STATUS_TRANSITION,
      PATIENT_RECORD_ERRORS.INVALID_STATUS_TRANSITION,
      { currentStatus, newStatus }
    );
  }
}

/**
 * Validates photo upload parameters
 */
export function validatePhotoUpload(
  file: File
): void {
  if (file.size > PATIENT_RECORD_CONSTANTS.MAX_PHOTO_SIZE) {
    throw new PatientRecordError(
      ERROR_MESSAGES.PHOTO_TOO_LARGE,
      PATIENT_RECORD_ERRORS.PHOTO_TOO_LARGE,
      { size: file.size }
    );
  }

  if (!PATIENT_RECORD_CONSTANTS.ALLOWED_PHOTO_TYPES.includes(file.type as 'image/jpeg' | 'image/png' | 'image/webp')) {
    throw new PatientRecordError(
      ERROR_MESSAGES.INVALID_PHOTO_TYPE,
      PATIENT_RECORD_ERRORS.INVALID_PHOTO_TYPE,
      { type: file.type }
    );
  }
}

/**
 * Validates a kitten name
 */
export function validateKittenName(name: string): string | undefined {
  if (!name) {
    return 'Name is required';
  }
  
  // No longer restricting name length since we handle display through abbreviation
  return undefined;
}