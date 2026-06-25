/**
 * File: index.ts
 * Path: src/features/progress/types
 */

// src/features/progress/types/index.ts
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import type { 
  StoolConsistencyScore,
  StoolColor,
  StoolQuantity 
} from '@/domain/progress/stool/types';

export type UIDateString = string;

export type ProgressTabType = 'growth' | 'stool';

interface BaseProgressEntryUI {
  id?: string;
  patientId: PatientId;  // Updated to use PatientId
  date: UIDateString;
  time: string;
  isNew?: boolean;
  createdAt?: UIDateString;
  updatedAt?: UIDateString;
}

export interface GrowthEntryUI extends BaseProgressEntryUI {
  type: 'growth';
  weight: number | undefined;
  weightUnit: 'oz' | 'g';
  growthNotes?: string;
}

export interface StoolEntryUI extends BaseProgressEntryUI {
  type: 'stool';
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  observations?: string;
}

export type ProgressEntryUI = GrowthEntryUI | StoolEntryUI;