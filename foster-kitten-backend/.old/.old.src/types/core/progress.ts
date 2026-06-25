/**
 * File: progress.ts
 * Path: src/types/core
 */

// src/types/core/progress.ts
// Include support for URI types, following the existing pattern

import { Timestamp, FieldValue } from 'firebase/firestore';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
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

// Core type definitions - updated to include uri type
export type EntryType = 'growth' | 'stool' | 'uri';
export type ProgressTabType = EntryType;

/**
 * UI date string format (YYYY-MM-DD)
 * This is used for form inputs and display
 * Conversion to/from domain ISO8601Date happens in mappers
 */
export type UIDateString = string;

/**
 * Base interface for common UI fields
 * Dates are kept as strings for direct use in form inputs
 */
export interface BaseEntryUI {
  id?: string;
  patientId: string;  // Kept as string for UI handling
  date: UIDateString;  // YYYY-MM-DD format
  time: string;        // HH:mm format
  isNew?: boolean;
  isRemoved?: boolean; // Used to flag entries that should be removed from UI (temp/new entries being canceled)
  createdAt?: UIDateString;
  updatedAt?: UIDateString;
}

// UI-specific entry types with fixed type issues
export interface GrowthEntryUI extends BaseEntryUI {
  type: 'growth';
  weight?: number | null;  // Changed from number | undefined to number | null
  weightUnit: 'oz' | 'g';  // Make this required
  growthNotes?: string;
}

export interface StoolEntryUI extends BaseEntryUI {
  type: 'stool';
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  observations?: string;
}

/**
 * UI representation of a URI symptom assessment
 */
export interface UriSymptomAssessmentUI {
  symptomType: UriSymptomType;
  score: UriSeverityScore;
  notes?: string;
}

/**
 * UI representation of a URI entry
 */
export interface UriEntryUI extends BaseEntryUI {
  type: 'uri';
  symptoms: UriSymptomAssessmentUI[];
  notes?: string;
  highestScore: UriSeverityScore;
  careRecommendation: UriCareRecommendation;
}

/**
 * Base interface for API/Firestore fields
 * Uses Firestore Timestamps for dates
 */
interface BaseEntryAPI {
  id: string;
  patientId: PatientId;  // Using domain PatientId
  date: Timestamp;
  time: string;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
  isNew?: boolean;
}

// API-specific entry types
export interface GrowthEntryAPI extends BaseEntryAPI {
  type: 'growth';
  weight?: number | null;
  weightUnit: 'g' | 'oz';
  growthNotes?: string;
}

export interface StoolEntryAPI extends BaseEntryAPI {
  type: 'stool';
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  observations?: string;
}

/**
 * API representation of a URI symptom assessment
 */
export interface UriSymptomAssessmentAPI {
  symptomType: UriSymptomType;
  score: UriSeverityScore;
  notes?: string;
}

/**
 * API representation of a URI entry
 */
export interface UriEntryAPI extends BaseEntryAPI {
  type: 'uri';
  symptoms: UriSymptomAssessmentAPI[];
  notes?: string;
  highestScore: UriSeverityScore;
  careRecommendation: UriCareRecommendation;
}

// Updated to include URI entry type
export type ProgressEntryUI = GrowthEntryUI | StoolEntryUI | UriEntryUI;
export type ProgressEntryAPI = GrowthEntryAPI | StoolEntryAPI | UriEntryAPI;

// Type guards - added URI type guard
export const isGrowthEntry = (entry: ProgressEntryUI): entry is GrowthEntryUI => 
  entry.type === 'growth';

export const isStoolEntry = (entry: ProgressEntryUI): entry is StoolEntryUI => 
  entry.type === 'stool';

export const isUriEntry = (entry: ProgressEntryUI): entry is UriEntryUI =>
  entry.type === 'uri';

// Props types for components
export interface TabBaseProps {
  entries: ProgressEntryUI[];
  onUpdateEntry: (entryId: string, updates: Partial<ProgressEntryUI>) => void;
  onDeleteEntry: (entryId: string) => void;
  isDeleting?: boolean;
  isExpanded: (entryId: string, isNew?: boolean) => boolean;
  setExpanded: (entryId: string, expanded: boolean) => void;
}

export interface EntryComponentProps<T extends ProgressEntryUI> {
  entry: T;
  isEditing: boolean;
  onUpdateEntry: (updates: Partial<T>) => void;
}

export interface EntryFormProps {
  entry: ProgressEntryUI;
  onUpdate: (updates: Partial<ProgressEntryUI>) => void;
  onDelete: () => void;
  isDeleting?: boolean;
  children: React.ReactNode | ((isEditing: boolean) => React.ReactNode);
  className?: string;
}