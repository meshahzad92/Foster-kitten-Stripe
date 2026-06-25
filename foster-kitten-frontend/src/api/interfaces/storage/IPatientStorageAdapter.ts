/**
 * File: IPatientStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/IPatientStorageAdapter.ts

import { IStorageAdapter } from './IStorageAdapter';
import type { PatientProfile, PatientId, PhotoMetadata } from '@/domain/patient';

/**
 * Interface for new patient data
 */
export interface NewPatientData {
  name: string;
  dateOfBirth: string;
  intake?: {
    date?: string;
    initialAssessment?: {
      sex?: 'male' | 'female' | 'unknown';
      breed?: string;
      notes?: string;
    };
  };
}

/**
 * Patient storage adapter interface
 * Handles persistence operations for patient records
 */
export interface IPatientStorageAdapter extends IStorageAdapter {
  /**
   * Get a patient by ID
   */
  getPatient(userId: string, patientId: PatientId): Promise<PatientProfile>;
  
  /**
   * Get all patients for a user
   */
  getPatients(userId: string): Promise<PatientProfile[]>;
  
  /**
   * Get patients for list views with minimal data (optimized for performance)
   */
  getPatientsForList(userId: string): Promise<Partial<PatientProfile>[]>;
  
  /**
   * Get active patients for a user
   */
  getActivePatients(userId: string): Promise<PatientProfile[]>;
  
  /**
   * Create a new patient
   */
  createPatient(userId: string, data: NewPatientData): Promise<PatientProfile>;
  
  /**
   * Update an existing patient
   */
  updatePatient(
    userId: string,
    patientId: string,
    updates: Partial<PatientProfile>
  ): Promise<void>;
  
  /**
   * Delete a patient
   */
  deletePatient(userId: string, patientId: string): Promise<void>;
  
  /**
   * Update patient photo
   */
  updatePhoto(
    userId: string,
    patientId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<PhotoMetadata>;
  
  /**
   * Delete patient photo
   */
  deletePhoto(userId: string, patientId: string): Promise<void>;
}