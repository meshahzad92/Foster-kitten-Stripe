/**
 * File: PatientRecordService.ts
 * Path: src/api/services/patient
 */

// src/api/services/patient/PatientRecordService.ts

import { BaseService } from '@/api/services/common/BaseService';
import { IPatientStorageAdapter } from '@/api/interfaces/storage/IPatientStorageAdapter';
import { FirestorePatientAdapter } from '@/api/adapters/storage/firestore/FirestorePatientAdapter';
import {
    type PatientProfile,
    type PatientId,
    type PhotoMetadata,
    createPatientId
} from '@/domain/patient';
import type { ServiceResponse } from '@/api/services/common/BaseService';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import { ServiceOperationError } from '@/api/services/common/BaseService';

interface NewPatientData {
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

export class PatientRecordService extends BaseService {
    private static instance: PatientRecordService;
    private storageAdapter: IPatientStorageAdapter;
    private initializationPromise: Promise<void> | null = null;
    
    private constructor() {
      super('PatientRecordService');
      this.storageAdapter = new FirestorePatientAdapter();
    }
    
    public static getInstance(): PatientRecordService {
      if (!PatientRecordService.instance) {
        PatientRecordService.instance = new PatientRecordService();
      }
      return PatientRecordService.instance;
    }

    public override async healthCheck(): Promise<boolean> {
      try {
        return await this.storageAdapter.checkConnection();
      } catch (error) {
        console.error('PatientRecordService health check failed:', error);
        return false;
      }
    }
    
    /**
     * Initialize the service with promise caching to prevent multiple concurrent initializations
     */
    public override async initialize(): Promise<void> {
      // Return existing promise if already initializing
      if (this.initializationPromise) {
        return this.initializationPromise;
      }
      
      // Already initialized
      if (this.initialized) {
        return Promise.resolve();
      }
      
      // Create and store the initialization promise
      this.initializationPromise = (async () => {
        try {
          // First ensure Firebase is ready
          await firebaseServiceManager.waitForFirebase();
          
          // Then ensure user is authenticated - with a longer timeout
          await firebaseServiceManager.waitForAuth(10000);
          
          // Now initialize our own services
          await this.initializeService();
          
          this.initialized = true;
          console.log('PatientRecordService initialized successfully');
          return;
        } catch (error) {
          console.error('PatientRecordService initialization failed:', error);
          // Reset promise so initialization can be attempted again
          this.initializationPromise = null;
          throw new ServiceOperationError(
            'PatientRecord',
            `Initialization failed: ${error instanceof Error ? error.message : String(error)}`,
            'INITIALIZATION_FAILED',
            error
          );
        } finally {
          // Clear the initialization promise to allow future initialization attempts
          this.initializationPromise = null;
        }
      })();
      
      return this.initializationPromise;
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
     * Ensure the service is initialized before proceeding
     * This method attempts initialization if not initialized and throws consistent errors
     */
    protected override async ensureInitialized(): Promise<void> {
      if (this.initialized) return;
      
      try {
        await this.initialize();
      } catch (error) {
        throw new ServiceOperationError(
            'PatientRecord',
            `Failed to initialize service: ${error instanceof Error ? error.message : String(error)}`,
            'INITIALIZATION_FAILED',
            error
        );
      }
      
      if (!this.initialized) {
        throw new ServiceOperationError(
            'PatientRecord',
            'Failed to initialize properly',
            'INITIALIZATION_FAILED'
        );
      }
    }

    /**
     * Create a new patient record
     */
    async createPatient(userId: string, data: NewPatientData): Promise<PatientProfile> {
        await this.ensureInitialized();
        
        if (!userId) {
            throw new ServiceOperationError(
                'PatientRecord',
                'Authentication required',
                'AUTH_REQUIRED'
            );
        }
        
        try {
            return await this.storageAdapter.createPatient(userId, data);
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Update an existing patient record
     */
    async updatePatient(
        userId: string,
        patientId: string,
        updates: Partial<PatientProfile>
    ): Promise<void> {
        await this.ensureInitialized();
        
        if (!userId) {
            throw new ServiceOperationError(
                'PatientRecord',
                'Authentication required: missing user ID',
                'AUTH_REQUIRED'
            );
        }
        
        try {
            await this.storageAdapter.updatePatient(userId, patientId, updates);
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Update patient photo
     */
    async updatePhoto(
        userId: string,
        patientId: string,
        file: File,
        adjustments?: PhotoMetadata['adjustments']
    ): Promise<PhotoMetadata> {
        await this.ensureInitialized();
        
        if (!userId) {
            throw new ServiceOperationError(
                'PatientRecord',
                'Authentication required: missing user ID',
                'AUTH_REQUIRED'
            );
        }
        
        try {
            return await this.storageAdapter.updatePhoto(userId, patientId, file, adjustments);
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Delete patient photo
     */
    async deletePhoto(userId: string, patientId: string): Promise<void> {
        await this.ensureInitialized();
        
        if (!userId) {
            throw new ServiceOperationError(
                'PatientRecord',
                'Authentication required: missing user ID',
                'AUTH_REQUIRED'
            );
        }
        
        try {
            await this.storageAdapter.deletePhoto(userId, patientId);
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Get a patient record
     */
    async getPatient(userId: string, patientId: string): Promise<PatientProfile> {
        await this.ensureInitialized();
        
        if (!userId) {
            throw new ServiceOperationError(
                'PatientRecord',
                'Authentication required: missing user ID',
                'AUTH_REQUIRED'
            );
        }
        
        try {
            return await this.storageAdapter.getPatient(userId, createPatientId(patientId));
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Get all patients for a user
     */
    async getPatients(userId: string): Promise<PatientProfile[]> {
        try {
            await this.ensureInitialized();
            
            if (!userId) {
                return []; // Return empty array for resilience instead of throwing
            }
            
            return await this.storageAdapter.getPatients(userId);
        } catch (error) {
            console.error('Error getting patients:', error);
            // Return empty array for resilience
            return [];
        }
    }

    /**
     * Get active patients
     */
    async getActivePatients(userId: string): Promise<PatientProfile[]> {
        try {
            await this.ensureInitialized();
            
            if (!userId) {
                return []; // Return empty array for resilience instead of throwing
            }
            
            return await this.storageAdapter.getActivePatients(userId);
        } catch (error) {
            console.error('Error getting active patients:', error);
            return []; // Return empty array for resilience
        }
    }

    /**
     * Delete a patient record
     */
    async deletePatient(userId: string, patientId: string): Promise<void> {
        await this.ensureInitialized();
        
        if (!userId) {
            throw new ServiceOperationError(
                'PatientRecord',
                'Authentication required: missing user ID',
                'AUTH_REQUIRED'
            );
        }
        
        try {
            await this.storageAdapter.deletePatient(userId, patientId);
        } catch (error) {
            throw this.handleError(error);
        }
    }
    
    /**
     * Enhanced error handling method
     */
    protected override handleError(error: unknown): Error {
        if (error instanceof ServiceOperationError) {
            // Pass through our standard service errors
            return error;
        }
        
        // Use BaseService's error handling, but wrap in our specific error type
        if (error instanceof Error) {
            return new ServiceOperationError(
                'PatientRecord',
                error.message,
                'PATIENT_SERVICE_ERROR',
                error
            );
        } else {
            return new ServiceOperationError(
                'PatientRecord',
                String(error),
                'PATIENT_SERVICE_ERROR',
                error
            );
        }
    }
}

export const patientRecordService = PatientRecordService.getInstance();

// Initialize the service in the background, but don't block
(async () => {
  try {
    await patientRecordService.initialize();
  } catch (error) {
    console.error('Failed to initialize PatientRecordService in background:', error);
  }
})();