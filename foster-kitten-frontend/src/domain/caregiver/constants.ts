/**
 * File: constants.ts
 * Path: src/domain/caregiver
 */

// src/domain/caregiver/constants.ts

export const CAREGIVER_CONSTANTS = {
    MAX_PHOTO_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_PHOTO_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
    MIN_NAME_LENGTH: 2,
    MAX_NAME_LENGTH: 50,
    MIN_AGE: 18,
    MAX_AGE: 100,
  } as const;
  
  export const CAREGIVER_ERRORS = {
    INVALID_NAME: 'INVALID_NAME',
    INVALID_AGE: 'INVALID_AGE',
    PHOTO_TOO_LARGE: 'PHOTO_TOO_LARGE',
    INVALID_PHOTO_TYPE: 'INVALID_PHOTO_TYPE',
  } as const;
  
  export const ERROR_MESSAGES = {
    [CAREGIVER_ERRORS.INVALID_NAME]: `Name must be between ${CAREGIVER_CONSTANTS.MIN_NAME_LENGTH} and ${CAREGIVER_CONSTANTS.MAX_NAME_LENGTH} characters`,
    [CAREGIVER_ERRORS.INVALID_AGE]: `Age must be between ${CAREGIVER_CONSTANTS.MIN_AGE} and ${CAREGIVER_CONSTANTS.MAX_AGE}`,
    [CAREGIVER_ERRORS.PHOTO_TOO_LARGE]: `Photo exceeds maximum size of ${CAREGIVER_CONSTANTS.MAX_PHOTO_SIZE / (1024 * 1024)}MB`,
    [CAREGIVER_ERRORS.INVALID_PHOTO_TYPE]: `Unsupported photo type. Allowed types: ${CAREGIVER_CONSTANTS.ALLOWED_PHOTO_TYPES.join(', ')}`,
  } as const;