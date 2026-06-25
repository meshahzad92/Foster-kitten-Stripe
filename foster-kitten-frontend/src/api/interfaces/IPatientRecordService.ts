/**
 * File: IPatientRecordService.ts
 * Path: src/api/interfaces
 */

// src/api/interfaces/IPatientRecordService.ts

import { IBaseService } from './core';
import type { ServiceResponse } from '@/types/shared/responses';
import type { PatientProfile, PatientId, PhotoMetadata } from '@/domain/patient';

/**
 * Interface for the Patient Record Service
 * Handles operations related to patient records
 */
export interface IPatientRecordService extends IBaseService {
  /**
   * Create a new patient record
   * 
   * @param userId User ID
   * @param data Patient data
   * @returns Created patient profile
   */
  createPatient(
    userId: string, 
    data: {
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
  ): Promise<PatientProfile>;

  /**
   * Update an existing patient record
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param updates Update data
   */
  updatePatient(
    userId: string,
    patientId: string,
    updates: Partial<PatientProfile>
  ): Promise<void>;

  /**
   * Update patient photo
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param file Photo file
   * @param adjustments Optional photo adjustments
   * @returns Photo metadata
   */
  updatePhoto(
    userId: string,
    patientId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<PhotoMetadata>;

  /**
   * Delete patient photo
   * 
   * @param userId User ID
   * @param patientId Patient ID
   */
  deletePhoto(
    userId: string,
    patientId: string
  ): Promise<void>;

  /**
   * Get a patient record
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Patient profile
   */
  getPatient(
    userId: string,
    patientId: string
  ): Promise<PatientProfile>;

  /**
   * Get all patients for a user
   * 
   * @param userId User ID
   * @returns Array of patient profiles
   */
  getPatients(
    userId: string
  ): Promise<PatientProfile[]>;

  /**
   * Get active patients for a user
   * 
   * @param userId User ID
   * @returns Array of active patient profiles
   */
  getActivePatients(
    userId: string
  ): Promise<PatientProfile[]>;

  /**
   * Delete a patient record
   * 
   * @param userId User ID
   * @param patientId Patient ID
   */
  deletePatient(
    userId: string,
    patientId: string
  ): Promise<void>;
}