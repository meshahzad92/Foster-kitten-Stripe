/**
 * File: discharge.ts
 * Path: src/domain/patient
 */

// src/domain/patient/discharge.ts

export const DischargeReason = {
    ADOPTED: 'adopted',
    TRANSFERRED: 'transferred',
    DECEASED: 'deceased',
    OTHER: 'other'
  } as const;
  
  export type DischargeReason = typeof DischargeReason[keyof typeof DischargeReason];