/**
 * File: status.ts
 * Path: src/domain/patient
 */

// src/domain/patient/status.ts

export const PatientStatus = {
    ACTIVE: 'active',
    COMPLETED: 'completed',
    ARCHIVED: 'archived'
  } as const;
  
  export type PatientStatus = typeof PatientStatus[keyof typeof PatientStatus];