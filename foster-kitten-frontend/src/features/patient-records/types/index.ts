/**
 * File: index.ts
 * Path: src/features/patient-records/types
 */

// src/features/patient-records/types/index.ts
import type { 
    PatientProfile, 
    PatientStatus, 
    DischargeReason 
  } from '@/domain/patient';
  
  /**
   * Props for patient record components
   */
  export interface PatientRecordProps {
    patient: PatientProfile;
    isEditing?: boolean;
    onSave?: (updates: Partial<PatientProfile>) => Promise<void>;
    onCancel?: () => void;
    className?: string;
  }
  
  /**
   * Status update payload
   */
  export interface PatientStatusUpdate {
    status: PatientStatus;
    discharge?: {
      date: string;
      reason: DischargeReason;
      notes?: string;
    };
  }
  
  /**
   * Patient update options
   */
  export interface PatientUpdateOptions {
    /** Whether to skip photo processing */
    skipPhotoProcessing?: boolean;
    /** Whether to trigger notifications */
    silent?: boolean;
    /** Custom metadata for the update */
    metadata?: Record<string, unknown>;
  }
  
  /**
   * Feature-specific errors
   */
  export class PatientRecordError extends Error {
    constructor(
      message: string,
      public code: string,
      public details?: unknown
    ) {
      super(message);
      this.name = 'PatientRecordError';
    }
  }