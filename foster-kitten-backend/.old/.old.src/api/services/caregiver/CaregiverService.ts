/**
 * File: CaregiverService.ts
 * Path: src/api/services/caregiver
 */

// src/api/services/caregiver/CaregiverService.ts
import { BaseService, ServiceResponse } from '@/api/services/common/BaseService';
import { ICaregiverStorageAdapter } from '@/api/interfaces/storage/ICaregiverStorageAdapter';
import { FirestoreCaregiverAdapter } from '@/api/adapters/storage/firestore/FirestoreCaregiverAdapter';
import { ICaregiverService } from '@/api/interfaces/core';
import { MapperFactory } from '@/api/factories/MapperFactory';
import type { 
  CaregiverProfile,
} from '@/domain/caregiver';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import type { PhotoMetadata } from '@/domain/photo';

export class CaregiverService extends BaseService implements ICaregiverService {
  private static instance: CaregiverService;
  private storageAdapter: ICaregiverStorageAdapter;
  
  private constructor() {
    super('CaregiverService');
    this.storageAdapter = new FirestoreCaregiverAdapter();
  }
  
  public static getInstance(): CaregiverService {
    if (!CaregiverService.instance) {
      CaregiverService.instance = new CaregiverService();
    }
    return CaregiverService.instance;
  }

  public override async healthCheck(): Promise<boolean> {
    try {
      return await this.storageAdapter.checkConnection();
    } catch (error) {
      console.error('CaregiverService health check failed:', error);
      return false;
    }
  }
  
  protected override async initializeService(): Promise<void> {
    try {
      await this.storageAdapter.initialize();
      this.initialized = true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get a caregiver profile
   */
  async getProfile(userId: string): Promise<ServiceResponse<CaregiverProfileUI | null>> {
    this.ensureInitialized();
    
    try {
      const profile = await this.storageAdapter.getProfile(userId);
      
      if (!profile) {
        return this.createSuccessResponse(null);
      }
      
      // Use the UI mapper to convert domain model to UI model
      const uiMapper = MapperFactory.getUIMapper('caregiver');
      const profileUI = uiMapper.toUI(profile);
      
      return this.createSuccessResponse(profileUI);
    } catch (error) {
      console.error('Error getting caregiver profile:', error);
      return this.createErrorResponse(this.handleError(error));
    }
  }

  /**
   * Create a new caregiver profile
   */
  async createProfile(userId: string, data: Partial<CaregiverProfileUI>): Promise<ServiceResponse<CaregiverProfileUI>> {
    this.ensureInitialized();
    
    try {
      // Convert UI model to domain model
      const uiMapper = MapperFactory.getUIMapper('caregiver');
      const domainData = uiMapper.partialToDomain(data);
      
      // Create the profile using the adapter
      const profile = await this.storageAdapter.createProfile(userId, domainData);
      
      // Convert back to UI model
      const profileUI = uiMapper.toUI(profile);
      
      return this.createSuccessResponse(profileUI);
    } catch (error) {
      console.error('Error creating caregiver profile:', error);
      return this.createErrorResponse(this.handleError(error));
    }
  }

  /**
   * Update caregiver profile
   */
  async updateProfile(
    userId: string,
    updates: Partial<CaregiverProfileUI>
  ): Promise<ServiceResponse<void>> {
    this.ensureInitialized();
    
    try {
      // Convert UI model updates to domain model updates
      const uiMapper = MapperFactory.getUIMapper('caregiver');
      const domainUpdates = uiMapper.partialToDomain(updates);
      
      await this.storageAdapter.updateProfile(userId, domainUpdates);
      return this.createSuccessResponse(undefined);
    } catch (error) {
      console.error('Error updating caregiver profile:', error);
      return this.createErrorResponse(this.handleError(error));
    }
  }

  /**
   * Update caregiver photo
   */
  async updatePhoto(
    userId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<ServiceResponse<PhotoMetadata>> {
    this.ensureInitialized();
    
    try {
      const photoMetadata = await this.storageAdapter.updatePhoto(userId, file, adjustments);
      return this.createSuccessResponse(photoMetadata);
    } catch (error) {
      console.error('Error updating photo:', error);
      return this.createErrorResponse(this.handleError(error));
    }
  }

  /**
   * Delete caregiver photo
   */
  async deletePhoto(userId: string): Promise<ServiceResponse<void>> {
    this.ensureInitialized();
    
    try {
      await this.storageAdapter.deletePhoto(userId);
      return this.createSuccessResponse(undefined);
    } catch (error) {
      console.error('Error deleting photo:', error);
      return this.createErrorResponse(this.handleError(error));
    }
  }
}

export const caregiverService = CaregiverService.getInstance();

// Initialize the service in the background
(async () => {
  try {
    await caregiverService.initialize();
  } catch (error) {
    console.error('Failed to initialize CaregiverService:', error);
  }
})();