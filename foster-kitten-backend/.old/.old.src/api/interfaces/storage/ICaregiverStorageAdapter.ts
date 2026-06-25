/**
 * File: ICaregiverStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/ICaregiverStorageAdapter.ts

import { IStorageAdapter } from './IStorageAdapter';
import type { CaregiverProfile } from '@/domain/caregiver';
import type { PhotoMetadata } from '@/domain/photo';

/**
 * Caregiver storage adapter interface
 * Handles persistence operations for caregiver profiles
 */
export interface ICaregiverStorageAdapter extends IStorageAdapter {
  /**
   * Get a caregiver profile
   */
  getProfile(userId: string): Promise<CaregiverProfile | null>;
  
  /**
   * Create a caregiver profile
   */
  createProfile(userId: string, data: Partial<CaregiverProfile>): Promise<CaregiverProfile>;
  
  /**
   * Update caregiver profile
   */
  updateProfile(
    userId: string,
    updates: Partial<CaregiverProfile>
  ): Promise<void>;
  
  /**
   * Update caregiver photo
   */
  updatePhoto(
    userId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<PhotoMetadata>;
  
  /**
   * Delete caregiver photo
   */
  deletePhoto(userId: string): Promise<void>;
}