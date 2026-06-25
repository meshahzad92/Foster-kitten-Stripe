/**
 * File: index.ts
 * Path: src/features/patient-records
 */

// src/features/patient-records/index.ts
// Public API exports for the patient records feature

// Main components
export { PatientRecordRouter } from './routes/PatientRecordRouter';
export { PatientContent } from './components/PatientContent';
export { NewPatientRecord } from './components/NewPatientRecord';

// Hooks
export { usePatientRecord } from './hooks/usePatientRecord';
export { usePatientList } from './hooks/usePatientList';
export { usePatientStatus } from './hooks/usePatientStatus';
export { useNewPatient } from './hooks/useNewPatient';

// Types
export type {
  PatientRecordProps,
  PatientStatusUpdate,
  PatientUpdateOptions
} from '@/features/patient-records/types';

// Navigation utilities
export { usePatientNavigation } from './utils/navigation';
export { patientUrls } from './utils/urls';