/**
 * File: types.ts
 * Path: src/domain/patient
 */

import type { Sex } from './sex';

export interface NewPatientData {
    name: string;
    dateOfBirth: string;
    intake?: {
      date?: string;
      initialAssessment?: {
        sex?: Sex;
        breed?: string;
        notes?: string;
      };
    };
}