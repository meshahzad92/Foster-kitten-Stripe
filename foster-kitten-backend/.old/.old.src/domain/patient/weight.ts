/**
 * File: weight.ts
 * Path: src/domain/patient
 */

// src/domain/patient/weight.ts

export interface Weight {
    value: number;
    unit: 'g' | 'oz';
    measurementQuality?: 'accurate' | 'estimated';
  }