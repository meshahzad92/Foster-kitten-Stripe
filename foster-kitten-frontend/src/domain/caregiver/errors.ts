/**
 * File: errors.ts
 * Path: src/domain/caregiver
 */

// src/domain/caregiver/errors.ts
export class CaregiverError extends Error {
    constructor(
      message: string,
      public code: string,
      public details?: unknown
    ) {
      super(message);
      this.name = 'CaregiverError';
    }
  }