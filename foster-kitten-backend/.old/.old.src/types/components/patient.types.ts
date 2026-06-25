/**
 * File: patient.types.ts
 * Path: src/types/components
 */

// src/types/components/patient.types.ts

import type { PatientProfile } from '@/domain/patient';
import type { PatientId } from '@/domain/patient';
import type { WeightData } from '@/domain/analytics';

/**
 * UI-specific types for patient selector components
 */
export interface PatientSelectorProps {
  patients: PatientProfile[];
  selectedPatient: PatientId | undefined;
  onPatientChange: (patientId: PatientId) => void;
  onAddNewClick?: () => void;
  className?: string;
  disabled?: boolean;
}

/**
 * Extended patient type with analytics data for UI components
 */
export interface PatientWithAnalytics extends PatientProfile {
  analyticsData?: {
    weightData?: WeightData;
  };
}

/**
 * Props for components that need a photo's adjustments
 */
export interface PatientPhotoProps {
  url?: string;
  adjustments?: {
    scale: number;
    position: { x: number; y: number };
  };
}

/**
 * Props for components that display patient status
 */
export interface PatientStatusDisplayProps {
  patient: PatientProfile;
  showBadge?: boolean;
  className?: string;
}

/**
 * Props for patient header components
 */
export interface PatientHeaderProps {
  patient: PatientProfile;
  className?: string;
  showPhoto?: boolean;
  showStatus?: boolean;
}

/**
 * Common props for patient form components
 */
export interface PatientFormProps {
  patient: PatientProfile;
  onSave: (updates: Partial<PatientProfile>) => Promise<void>;
  onCancel?: () => void;
  isSaving?: boolean;
  className?: string;
}

/**
 * Utility type for handling patient selection events
 */
export type PatientSelectionHandler = (patientId: PatientId) => void;

/**
 * Constants for patient-related UI components
 */
export const PATIENT_UI_CONSTANTS = {
  DEFAULT_PHOTO_SIZE: 48,
  MAX_NAME_LENGTH: 50,
  STATUS_COLORS: {
    active: 'emerald',
    completed: 'blue',
    archived: 'gray'
  },
  ANIMATIONS: {
    TRANSITION_DURATION: 150
  }
} as const;