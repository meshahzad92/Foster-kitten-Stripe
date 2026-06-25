/**
 * File: core.ts
 * Path: src/api/interfaces
 */

// src/api/interfaces/core.ts

import type { ServiceResponse } from '@/types/shared/responses';
import type { Patient } from '@/types/core/patient';
import type { ProgressEntryUI } from '@/types/core/progress';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import type { AnalyticsResponse } from '@/features/analytics/types/analytics';
import type { PhotoMetadata } from '@/domain/photo';
import { ISO8601Date } from '@/domain/shared/DateType';

// Base service interface
export interface IBaseService {
  initialize(): Promise<void>;
  healthCheck(): Promise<boolean>;
}

// Analytics Service Interface
export interface IAnalyticsService extends IBaseService {
  getPatientAnalytics(patientId: string): Promise<AnalyticsResponse<any>>;
  getPatientMetrics(patientId: string): Promise<ServiceResponse<any>>;
}

// Patient Records Service Interface
export interface IPatientRecordsService extends IBaseService {
  getPatient(patientId: string): Promise<ServiceResponse<Patient>>;
  updatePatient(patientId: string, data: Partial<Patient>): Promise<ServiceResponse<void>>;
  deletePatient(patientId: string): Promise<ServiceResponse<void>>;
  getPatients(): Promise<ServiceResponse<Patient[]>>;
}

// Progress Service Interface
export interface IProgressService {
  addEntry(userId: string, patientId: string, data: Partial<ProgressEntryUI>): Promise<ProgressEntryUI>;
  updateEntry(userId: string, patientId: string, entryId: string, data: Partial<ProgressEntryUI>): Promise<void>;
  deleteEntry(userId: string, patientId: string, entryId: string): Promise<void>;
  subscribeToEntries(userId: string, patientId: string, callback: (entries: ProgressEntryUI[]) => void, onError?: (error: IProgressError) => void): () => void;
}

// Caregiver Service Interface
export interface ICaregiverService extends IBaseService {
  getProfile(userId: string): Promise<ServiceResponse<CaregiverProfileUI | null>>;
  createProfile(userId: string, data: Partial<CaregiverProfileUI>): Promise<ServiceResponse<CaregiverProfileUI>>;
  updateProfile(userId: string, updates: Partial<CaregiverProfileUI>): Promise<ServiceResponse<void>>;
  updatePhoto(
    userId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<ServiceResponse<PhotoMetadata>>;
  deletePhoto(userId: string): Promise<ServiceResponse<void>>;
}

export interface IProgressError {
  name: string;
  code: string;
  message: string;
  timestamp: ISO8601Date;
  context?: Record<string, unknown>;
  originalError?: unknown;
}