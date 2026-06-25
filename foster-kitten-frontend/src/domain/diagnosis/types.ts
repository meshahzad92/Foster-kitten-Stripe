/**
 * File: types.ts
 * Path: src/domain/diagnosis
 */

import { Brand } from "../types/brand";
import { ISO8601Date } from "@/domain/shared/DateType";
import { PatientId } from "@/domain/patient";

/**
 * Unique identifier for a diagnosis
 */
export type DiagnosisId = Brand<string, 'DiagnosisId'>;

/**
 * Create a typed diagnosis ID from a string
 */
export function createDiagnosisId(id: string): DiagnosisId {
  return id as DiagnosisId;
}

/**
 * Severity level of a diagnosis
 */
export const DiagnosisSeverity = {
  MILD: 'mild',
  MODERATE: 'moderate',
  SEVERE: 'severe'
} as const;

export type DiagnosisSeverity = typeof DiagnosisSeverity[keyof typeof DiagnosisSeverity];

/**
 * Status of a diagnosis - Simplified to active/resolved
 */
export const DiagnosisStatus = {
  ACTIVE: 'active',
  RESOLVED: 'resolved'
} as const;

export type DiagnosisStatus = typeof DiagnosisStatus[keyof typeof DiagnosisStatus];

/**
 * Categories of diagnoses for filtering and organization
 * Expanded with more clinically relevant categories
 */
export const DiagnosisCategory = {
  RESPIRATORY: 'respiratory',
  GASTROINTESTINAL: 'gastrointestinal',
  NEUROLOGICAL: 'neurological',
  IMMUNOLOGICAL: 'immunological',
  METABOLIC: 'metabolic',
  INFECTIOUS: 'infectious',
  PARASITIC: 'parasitic',
  CONGENITAL: 'congenital',
  DEVELOPMENTAL: 'developmental',
  BEHAVIORAL: 'behavioral',
  TRAUMATIC: 'traumatic',
  DERMATOLOGICAL: 'dermatological',
  MUSCULOSKELETAL: 'musculoskeletal',
  NUTRITIONAL: 'nutritional',
  HEMATOLOGICAL: 'hematological',
  OTHER: 'other'
} as const;

export type DiagnosisCategory = typeof DiagnosisCategory[keyof typeof DiagnosisCategory];

/**
 * A medication associated with a diagnosis
 */
export interface Medication {
  name: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  notes?: string;
}

/**
 * A symptom observed in the patient
 */
export interface Symptom {
  description: string;
  onsetDate?: ISO8601Date;
  severity?: DiagnosisSeverity;
  notes?: string;
}

/**
 * A treatment protocol for a diagnosis
 */
export interface TreatmentProtocol {
  description: string;
  instructions: string;
  duration?: string;
  medications?: Medication[];
  followUpRequired?: boolean;
  notes?: string;
}

/**
 * Core diagnosis entity
 */
export interface Diagnosis {
  id: DiagnosisId;
  patientId: PatientId;
  name: string;
  category: DiagnosisCategory;
  secondaryCategories?: DiagnosisCategory[]; // New field for multi-category support
  status: DiagnosisStatus;
  severity: DiagnosisSeverity;
  diagnosisDate: ISO8601Date;
  resolutionDate?: ISO8601Date;
  symptoms: Symptom[];
  possibleCauses?: string[];
  medications?: Medication[];
  treatmentProtocol?: TreatmentProtocol;
  notes?: string;
  veterinarianName?: string;
  metadata: {
    createdAt: ISO8601Date;
    updatedAt: ISO8601Date;
    version: number;
  };
}

/**
 * Data for creating a new diagnosis
 */
export interface NewDiagnosisData {
  patientId: PatientId;
  name: string;
  category: DiagnosisCategory;
  secondaryCategories?: DiagnosisCategory[]; // Adding support to NewDiagnosisData
  status: DiagnosisStatus;
  severity: DiagnosisSeverity;
  diagnosisDate: string;
  resolutionDate?: string;
  symptoms: Omit<Symptom, 'onsetDate'>[];
  possibleCauses?: string[];
  medications?: Medication[];
  treatmentProtocol?: Omit<TreatmentProtocol, 'medications'>;
  notes?: string;
  veterinarianName?: string;
}