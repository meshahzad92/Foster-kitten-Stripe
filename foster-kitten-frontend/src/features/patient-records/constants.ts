/**
 * File: constants.ts
 * Path: src/features/patient-records
 */

// src/features/patient-records/constants.ts
  /**
   * Feature-specific constants
   */
  export const PATIENT_RECORD_CONSTANTS = {
    /**
     * Maximum allowed file size for photos
     */
    MAX_PHOTO_SIZE: 5 * 1024 * 1024, // 5MB
  
    /**
     * Allowed photo file types
     */
    ALLOWED_PHOTO_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  
    /**
     * Default photo adjustments
     */
    DEFAULT_PHOTO_ADJUSTMENTS: {
      scale: 1,
      position: { x: 50, y: 50 }
    },
  
    /**
     * Status transition rules
     */
    STATUS_TRANSITIONS: {
      active: ['completed', 'archived'],
      completed: ['archived'],
      archived: []
    }
  } as const;
  
  // src/features/patient-records/errors.ts
  /**
   * Error codes specific to patient records feature
   */
  export const PATIENT_RECORD_ERRORS = {
    INVALID_STATUS_TRANSITION: 'INVALID_STATUS_TRANSITION',
    PHOTO_TOO_LARGE: 'PHOTO_TOO_LARGE',
    INVALID_PHOTO_TYPE: 'INVALID_PHOTO_TYPE',
    MISSING_REQUIRED_FIELDS: 'MISSING_REQUIRED_FIELDS',
    INVALID_DATE: 'INVALID_DATE'
  } as const;
  
  /**
   * Error messages
   */
  export const ERROR_MESSAGES = {
    [PATIENT_RECORD_ERRORS.INVALID_STATUS_TRANSITION]: 'Invalid status transition',
    [PATIENT_RECORD_ERRORS.PHOTO_TOO_LARGE]: `Photo exceeds maximum size of ${PATIENT_RECORD_CONSTANTS.MAX_PHOTO_SIZE / (1024 * 1024)}MB`,
    [PATIENT_RECORD_ERRORS.INVALID_PHOTO_TYPE]: `Unsupported photo type. Allowed types: ${PATIENT_RECORD_CONSTANTS.ALLOWED_PHOTO_TYPES.join(', ')}`,
    [PATIENT_RECORD_ERRORS.MISSING_REQUIRED_FIELDS]: 'Required fields are missing',
    [PATIENT_RECORD_ERRORS.INVALID_DATE]: 'Invalid date provided'
  } as const;