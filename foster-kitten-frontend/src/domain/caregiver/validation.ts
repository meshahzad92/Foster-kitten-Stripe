/**
 * File: validation.ts
 * Path: src/domain/caregiver
 */

// src/domain/caregiver/validation.ts

import { CaregiverProfile } from '@/domain/caregiver/profile';
import { CaregiverError } from '@/domain/caregiver/errors';
import { CAREGIVER_CONSTANTS, CAREGIVER_ERRORS, ERROR_MESSAGES } from '@/domain/caregiver/constants';

export function validateCaregiverProfile(profile: Partial<CaregiverProfile>): void {
  // Validate name
  if (!profile.name || 
      profile.name.length < CAREGIVER_CONSTANTS.MIN_NAME_LENGTH || 
      profile.name.length > CAREGIVER_CONSTANTS.MAX_NAME_LENGTH) {
    throw new CaregiverError(
      ERROR_MESSAGES[CAREGIVER_ERRORS.INVALID_NAME],
      CAREGIVER_ERRORS.INVALID_NAME
    );
  }

  // Validate age if provided
  if (profile.age !== undefined && (
      profile.age < CAREGIVER_CONSTANTS.MIN_AGE || 
      profile.age > CAREGIVER_CONSTANTS.MAX_AGE)) {
    throw new CaregiverError(
      ERROR_MESSAGES[CAREGIVER_ERRORS.INVALID_AGE],
      CAREGIVER_ERRORS.INVALID_AGE
    );
  }
}