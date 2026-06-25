/**
 * File: types.ts
 * Path: src/infrastructure/firebase
 */

// src/infrastructure/firebase/types.ts

import { Timestamp, FieldValue } from 'firebase/firestore';
import type { 
  PatientStatus,
  Sex,
  DischargeReason,
  Weight,
  PatientId
} from '@/domain/patient';
import type { 
  StoolConsistencyScore, 
  StoolColor, 
  StoolQuantity 
} from '@/domain/progress/stool/types';
import type {
  UriSymptomType,
  UriSeverityScore,
  UriCareRecommendation
} from '@/domain/progress/uri/types';

export interface BaseFirestoreDoc {
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface FirestorePhotoMetadata {
  url: string;
  path: string;
  uploadedAt: Timestamp;
  adjustments?: {
    scale: number;
    position: { x: number; y: number };
  };
}

export interface FirestorePatient extends BaseFirestoreDoc {
  name: string;
  dateOfBirth: Timestamp;
  intake: {
    date: Timestamp;
    initialAssessment: {
      sex: Sex;
      breed?: string;
      notes?: string;
    };
  };
  status: PatientStatus;
  discharge?: {
    date: Timestamp;
    reason: DischargeReason;
    finalAssessment?: {
      weight?: Weight;
      notes?: string;
    };
  };
  photo?: FirestorePhotoMetadata;
  metadata: {
    createdAt: Timestamp;
    updatedAt: Timestamp;
    version: number;
  };
}

/**
 * Base interface for all progress entries in Firestore
 */
export interface BaseFirestoreEntry extends BaseFirestoreDoc {
  patientId: PatientId | string;  // Updated to accept PatientId
  date: Timestamp;
  time: string;
  isNew: boolean;
}

/**
 * Firestore representation of a weight/growth entry
 */
export interface FirestoreGrowthEntry extends BaseFirestoreEntry {
  type: 'growth';
  weight: number | null;  // Updated to allow null
  weightUnit: 'g' | 'oz';
  growthNotes?: string;
}

/**
 * Firestore representation of a stool entry
 */
export interface FirestoreStoolEntry extends BaseFirestoreEntry {
  type: 'stool';
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  observations?: string;
}

/**
 * Firestore representation of a URI symptom assessment
 */
export interface FirestoreUriSymptomAssessment {
  symptomType: string;
  score: number;
  notes?: string;
}

/**
 * Firestore representation of a URI entry
 */
export interface FirestoreUriEntry extends BaseFirestoreEntry {
  type: 'uri';
  symptoms: FirestoreUriSymptomAssessment[];
  notes?: string;
  highestScore: number;
  careRecommendation: string;
}

/**
 * Union type for progress entries
 * @deprecated This type is maintained for backward compatibility during the migration.
 * Prefer using the specialized types directly when possible.
 */
export type FirestoreEntry = FirestoreGrowthEntry | FirestoreStoolEntry | FirestoreUriEntry;

/**
 * Type guard to check if an entry is a FirestoreGrowthEntry
 */
export function isFirestoreGrowthEntry(entry: FirestoreEntry): entry is FirestoreGrowthEntry {
  return entry.type === 'growth';
}

/**
 * Type guard to check if an entry is a FirestoreStoolEntry
 */
export function isFirestoreStoolEntry(entry: FirestoreEntry): entry is FirestoreStoolEntry {
  return entry.type === 'stool';
}

/**
 * Type guard to check if an entry is a FirestoreUriEntry
 */
export function isFirestoreUriEntry(entry: FirestoreEntry): entry is FirestoreUriEntry {
  return entry.type === 'uri';
}