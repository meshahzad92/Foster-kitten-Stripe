/**
 * File: sex.ts
 * Path: src/domain/patient
 */

// src/domain/patient/sex.ts

export const Sex = {
    MALE: 'male',
    FEMALE: 'female',
    UNKNOWN: 'unknown'
  } as const;
  
  export type Sex = typeof Sex[keyof typeof Sex];