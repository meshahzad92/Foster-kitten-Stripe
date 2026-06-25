/**
 * File: errors.ts
 * Path: src/domain/patient
 */

// src/domain/types/patient/errors.ts
export class PatientError extends Error {
    constructor(
      message: string,
      public code: string,
      public details?: unknown
    ) {
      super(message);
      this.name = 'PatientError';
    }
  }
  