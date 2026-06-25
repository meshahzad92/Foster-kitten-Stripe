/**
 * File: ICaregiverService.ts
 * Path: src/api/interfaces
 */

// src/api/interfaces/ICaregiverService.ts

import { IBaseService } from './core';
import type { ServiceResponse } from '@/types/shared/responses';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import type { PhotoMetadata } from '@/domain/photo';

/**
 * Interface for the Caregiver Service
 * Handles operations related to caregiver profiles
 */
export interface ICaregiverService extends IBaseService {
  /**
   * Get a caregiver profile
   * @param userId User ID
   * @returns Caregiver profile or null if not found
   */
  getProfile(userId: string): Promise<ServiceResponse<CaregiverProfileUI | null>>;

  /**
   * Create a new caregiver profile
   * @param userId User ID
   * @param data Initial caregiver data
   * @returns Created caregiver profile
   */
  createProfile(userId: string, data: Partial<CaregiverProfileUI>): Promise<ServiceResponse<CaregiverProfileUI>>;

  /**
   * Update an existing caregiver profile
   * @param userId User ID
   * @param updates Profile updates
   */
  updateProfile(userId: string, updates: Partial<CaregiverProfileUI>): Promise<ServiceResponse<void>>;

  /**
   * Update caregiver photo
   * @param userId User ID
   * @param file Photo file
   * @param adjustments Optional photo adjustments
   * @returns Photo metadata
   */
  updatePhoto(
    userId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<ServiceResponse<PhotoMetadata>>;

  /**
   * Delete caregiver photo
   * @param userId User ID
   */
  deletePhoto(userId: string): Promise<ServiceResponse<void>>;
}