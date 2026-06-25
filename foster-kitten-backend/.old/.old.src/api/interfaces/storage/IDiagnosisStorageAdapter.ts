/**
 * File: IDiagnosisStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

import { IStorageAdapter } from './IStorageAdapter';
import type { Diagnosis, DiagnosisId, NewDiagnosisData } from '@/domain/diagnosis';
import type { PatientId } from '@/domain/patient';

/**
 * Interface for diagnosis storage adapter
 * Handles persistence operations for diagnosis records
 */
export interface IDiagnosisStorageAdapter extends IStorageAdapter {
  /**
   * Get a diagnosis by ID
   */
  getDiagnosis(userId: string, patientId: PatientId, diagnosisId: DiagnosisId): Promise<Diagnosis>;
  
  /**
   * Get all diagnoses for a patient
   */
  getDiagnoses(userId: string, patientId: PatientId): Promise<Diagnosis[]>;
  
  /**
   * Get active diagnoses for a patient (not resolved or ruled out)
   */
  getActiveDiagnoses(userId: string, patientId: PatientId): Promise<Diagnosis[]>;
  
  /**
   * Create a new diagnosis
   */
  createDiagnosis(userId: string, data: NewDiagnosisData): Promise<Diagnosis>;
  
  /**
   * Update an existing diagnosis
   */
  updateDiagnosis(
    userId: string,
    patientId: PatientId,
    diagnosisId: DiagnosisId,
    updates: Partial<Diagnosis>
  ): Promise<void>;
  
  /**
   * Delete a diagnosis
   */
  deleteDiagnosis(userId: string, patientId: PatientId, diagnosisId: DiagnosisId): Promise<void>;
  
  /**
   * Get diagnoses by category
   */
  getDiagnosesByCategory(userId: string, patientId: PatientId, category: string): Promise<Diagnosis[]>;
  
  /**
   * Get diagnoses by status
   */
  getDiagnosesByStatus(userId: string, patientId: PatientId, status: string): Promise<Diagnosis[]>;
}