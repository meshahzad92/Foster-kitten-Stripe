/**
 * File: core.ts
 * Path: src/api/interfaces
 */

// src/api/interfaces/core.ts

import type { ServiceResponse } from '@/types/shared/responses';
import type { Patient } from '@/types/core/patient';
import type { ProgressEntryUI, GrowthEntryUI, StoolEntryUI, UriEntryUI } from '@/types/core/progress';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import type { AnalyticsResponse } from '@/features/analytics/types/analytics';
import type { PhotoMetadata } from '@/domain/photo';
import { ISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { StoolConsistencyScore, StoolColor } from '@/domain/progress/stool/types';
import { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';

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

// Weight Service Interface
export interface IWeightService extends IBaseService {
  addEntry(userId: string, patientId: string, data: Partial<GrowthEntryUI>): Promise<ServiceResponse<GrowthEntryUI>>;
  getEntries(userId: string, patientId: PatientId, options?: { startDate?: ISO8601Date; endDate?: ISO8601Date }): Promise<ServiceResponse<GrowthEntryUI[]>>;
  updateEntry(userId: string, patientId: PatientId, entryId: string, updates: Partial<GrowthEntryUI>): Promise<ServiceResponse<void>>;
  deleteEntry(userId: string, patientId: PatientId, entryId: string): Promise<ServiceResponse<void>>;
  subscribeToEntries(userId: string, patientId: PatientId, callback: (entries: GrowthEntryUI[]) => void, onError?: (error: Error) => void): () => void;
  getLatestEntry(userId: string, patientId: PatientId): Promise<ServiceResponse<GrowthEntryUI | null>>;
  getWeightStatistics(userId: string, patientId: PatientId): Promise<ServiceResponse<{ count: number; earliest: GrowthEntryUI | null; latest: GrowthEntryUI | null; averageGain: number | null }>>;
  analyzeWeightTrends(userId: string, patientId: PatientId): Promise<ServiceResponse<{ weightByWeek: { week: string; averageWeight: number }[]; growthRate: number | null; isGrowthNormal: boolean | null }>>;
}

// Stool Service Interface
export interface IStoolService extends IBaseService {
  addEntry(userId: string, patientId: string, data: Partial<StoolEntryUI>): Promise<ServiceResponse<StoolEntryUI>>;
  getEntries(userId: string, patientId: PatientId, options?: { startDate?: ISO8601Date; endDate?: ISO8601Date; consistency?: StoolConsistencyScore; color?: StoolColor }): Promise<ServiceResponse<StoolEntryUI[]>>;
  updateEntry(userId: string, patientId: PatientId, entryId: string, updates: Partial<StoolEntryUI>): Promise<ServiceResponse<void>>;
  deleteEntry(userId: string, patientId: PatientId, entryId: string): Promise<ServiceResponse<void>>;
  subscribeToEntries(userId: string, patientId: PatientId, callback: (entries: StoolEntryUI[]) => void, onError?: (error: Error) => void): () => void;
  getLatestEntry(userId: string, patientId: PatientId): Promise<ServiceResponse<StoolEntryUI | null>>;
  getStoolStatistics(userId: string, patientId: PatientId): Promise<ServiceResponse<{ count: number; consistencyDistribution: Record<StoolConsistencyScore, number>; colorDistribution: Record<StoolColor, number>; latest: StoolEntryUI | null; healthStatus: 'normal' | 'concern' | 'warning' | 'unknown'; }>>;
  analyzeStoolPatterns(userId: string, patientId: PatientId): Promise<ServiceResponse<{ frequencyByWeek: { week: string; count: number }[]; consistencyTrend: { date: string; consistency: number }[]; abnormalColors: { date: string; color: StoolColor }[]; healthConcerns: string[]; }>>;
}

// URI Service Interface
export interface IUriService extends IBaseService {
  addEntry(userId: string, patientId: string, data: Partial<UriEntryUI>): Promise<ServiceResponse<UriEntryUI>>;
  getEntries(userId: string, patientId: PatientId, options?: { startDate?: ISO8601Date; endDate?: ISO8601Date; symptomType?: UriSymptomType; severity?: UriSeverityScore }): Promise<ServiceResponse<UriEntryUI[]>>;
  updateEntry(userId: string, patientId: PatientId, entryId: string, updates: Partial<UriEntryUI>): Promise<ServiceResponse<void>>;
  deleteEntry(userId: string, patientId: PatientId, entryId: string): Promise<ServiceResponse<void>>;
  subscribeToEntries(userId: string, patientId: PatientId, callback: (entries: UriEntryUI[]) => void, onError?: (error: Error) => void): () => void;
  getLatestEntry(userId: string, patientId: PatientId): Promise<ServiceResponse<UriEntryUI | null>>;
  getUriStatistics(userId: string, patientId: PatientId): Promise<ServiceResponse<{ count: number; latestEntry: UriEntryUI | null; symptomFrequency: Partial<Record<UriSymptomType, number>>; severityDistribution: Record<UriSeverityScore, number>; requiresVeterinaryCare: boolean; timeframeForCare: string | null; }>>;
  analyzeUriTrends(userId: string, patientId: PatientId): Promise<ServiceResponse<{ symptomProgression: Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>; overallSeverityTrend: {date: string; score: UriSeverityScore}[]; mostCommonSymptoms: {symptomType: UriSymptomType; count: number}[]; mostSevereSymptoms: {symptomType: UriSymptomType; maxScore: UriSeverityScore}[]; }>>;
}

export interface IProgressError {
  name: string;
  code: string;
  message: string;
  timestamp: ISO8601Date;
  context?: Record<string, unknown>;
  originalError?: unknown;
}