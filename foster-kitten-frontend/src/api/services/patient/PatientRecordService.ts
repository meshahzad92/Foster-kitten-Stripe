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
import { createExamplePatient, isExamplePatient } from '@/features/patient-records/utils/examplePatient';
import type { ServiceResponse } from '@/api/services/common/BaseService';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import { ServiceOperationError } from '@/api/services/common/BaseService';
import { IPatientRecordService } from '@/api/interfaces/IPatientRecordService';
import { MapperFactory } from '@/api/factories/MapperFactory';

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

export class PatientRecordService extends BaseService implements IPatientRecordService {
    private static instance: PatientRecordService;
    private storageAdapter: IPatientStorageAdapter;
    private initializationPromise: Promise<void> | null = null;
    private lazyInitialized = false;
    private lazyInitializationPromise: Promise<void> | null = null;

    private constructor() {
      super('PatientRecordService');
      this.storageAdapter = new FirestorePatientAdapter();
    }
    
    public static getInstance(): PatientRecordService {
      if (!PatientRecordService.instance) {
        PatientRecordService.instance = new PatientRecordService();
        // Start lazy initialization in the background
        PatientRecordService.instance.startLazyInitialization();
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
     * Start lazy initialization in the background without blocking the main thread
     * This method is called automatically when the singleton instance is created
     */
    private startLazyInitialization(): void {
      if (this.lazyInitializationPromise) return;
      
      this.lazyInitializationPromise = (async () => {
        try {
          // Use a shorter timeout for initial lazy loading
          await firebaseServiceManager.waitForFirebase(3000).catch(err => {
            console.warn('Firebase wait timed out during lazy init, continuing anyway:', err);
          });
          
          // Pre-initialize storage adapter in the background
          this.storageAdapter.initialize().catch(err => {
            console.warn('Background storage adapter initialization failed:', err);
          });
          
          this.lazyInitialized = true;
          console.log('PatientRecordService lazy initialization completed');
        } catch (error) {
          console.warn('PatientRecordService lazy initialization failed:', error);
          // Don't throw, just log the warning
        } finally {
          // Keep the promise for status checking
        }
      })();
    }
    
    /**
     * Initialize the service with promise caching to prevent multiple concurrent initializations
     * This has been optimized to be non-blocking for most use cases by leveraging lazy initialization
     */
    public override async initialize(): Promise<void> {
      // Return existing promise if already initializing
      if (this.initializationPromise) {
        return this.initializationPromise;
      }
      
      // Already fully initialized
      if (this.initialized) {
        return Promise.resolve();
      }
      
      // Create and store the initialization promise
      this.initializationPromise = (async () => {
        try {
          // Check if lazy initialization has already completed
          if (this.lazyInitialized) {
            // If lazy initialization succeeded, we can skip some steps
            console.log('PatientRecordService using completed lazy initialization');
          } else {
            // Wait for Firebase but with shorter timeout in case lazy init didn't complete
            await firebaseServiceManager.waitForFirebase(5000).catch(err => {
              console.warn('Firebase wait timed out during initialization, continuing anyway:', err);
            });
          }
          
          // Only wait for auth when absolutely necessary
          const authReady = await firebaseServiceManager.checkAuthReady();
          if (!authReady) {
            // Only wait for auth with a short timeout to avoid blocking
            console.log('PatientRecordService waiting for auth (with shorter timeout)');
            await firebaseServiceManager.waitForAuth(3000).catch(err => {
              console.warn('Auth wait timed out, continuing without auth:', err);
            });
          }
          
          // Complete initialization of service components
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
        // Only initialize the adapter if it's not already done by lazy initialization
        if (!this.lazyInitialized || !this.storageAdapter.isInitialized?.()) {
          await this.storageAdapter.initialize();
        }
        this.initialized = true;
      } catch (error) {
        throw this.handleError(error);
      }
    }

    /**
     * Ensure the service is initialized before proceeding
     * This method has been optimized to perform minimal waiting and avoid blocking operations
     */
    protected override async ensureInitialized(): Promise<void> {
      if (this.initialized) return;
      
      try {
        // If lazy initialization has completed, we can do a faster initialization
        if (this.lazyInitialized) {
          // Quick initialization path for operations after lazy init
          await this.initializeService();
          return;
        }
        
        // Normal initialization path
        await this.initialize();
      } catch (error) {
        // Try one more time with simplified initialization for resilience
        if (!this.initialized) {
          try {
            console.warn('Attempting simplified initialization after failure');
            await this.storageAdapter.initialize();
            this.initialized = true;
            return;
          } catch (fallbackError) {
            console.error('Simplified initialization also failed:', fallbackError);
          }
        }
        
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
            // The storage adapter already knows how to handle NewPatientData
            const savedPatient = await this.storageAdapter.createPatient(userId, data);
            return savedPatient;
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
            // Pass updates directly to storage adapter - the adapter 
            // already knows how to handle Partial<PatientProfile> objects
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
     * Get a patient record - uses cached initialization when possible
     */
    async getPatient(userId: string, patientId: string): Promise<PatientProfile> {
        // Check if this is the example patient
        if (isExamplePatient(patientId)) {
            return createExamplePatient();
        }
        
        // Attempt quick initialization if lazy init is done
        if (!this.initialized && this.lazyInitialized) {
            try {
                await this.initializeService();
                this.initialized = true;
            } catch (error) {
                // Fall back to full initialization if quick init fails
                await this.ensureInitialized();
            }
        } else {
            await this.ensureInitialized();
        }
        
        if (!userId) {
            throw new ServiceOperationError(
                'PatientRecord',
                'Authentication required: missing user ID',
                'AUTH_REQUIRED'
            );
        }
        
        try {
            const typedPatientId = createPatientId(patientId);
            const patient = await this.storageAdapter.getPatient(userId, typedPatientId);
            
            // Use storageMapper for any transformation needed
            const storageMapper = MapperFactory.getStorageMapper('patient');
            return storageMapper.toDomain(patient.id.valueOf(), patient);
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Get all patients for a user - this method implements resilient data loading
     */
    async getPatients(userId: string): Promise<PatientProfile[]> {
        // For getPatients, we can be more resilient and attempt to load even if not fully initialized
        if (!this.initialized) {
            try {
                // Try quick initialization first - to avoid waiting for full auth
                if (this.lazyInitialized) {
                    await this.initializeService();
                    this.initialized = true;
                } else {
                    // Start initialization in background but don't await it
                    this.initialize().catch(err => {
                        console.warn('Background initialization failed:', err);
                    });
                }
            } catch (error) {
                console.warn('Failed to initialize on demand:', error);
                // Continue anyway - we'll try to fetch with minimal initialization
            }
        }

        try {
            if (!userId) {
                return []; // Return empty array for resilience instead of throwing
            }
            
            // Directly initialize adapter if needed for extra resilience
            if (!this.initialized && !this.storageAdapter.isInitialized?.()) {
                try {
                    await this.storageAdapter.initialize();
                } catch (error) {
                    console.warn('Resilient adapter initialization failed:', error);
                    // Continue anyway - we'll try to fetch even if initialization failed
                }
            }
            
            const patients = await this.storageAdapter.getPatients(userId);
            
            // Use storageMapper for consistent transformation
            const storageMapper = MapperFactory.getStorageMapper('patient');
            return patients.map(patient => 
                storageMapper.toDomain(patient.id.valueOf(), patient)
            );
        } catch (error) {
            console.error('Error getting patients:', error);
            // Return empty array for resilience
            return [];
        }
    }

    /**
     * Get active patients - implements resilient data loading
     */
    async getActivePatients(userId: string): Promise<PatientProfile[]> {
        // Use the same resilient approach as getPatients
        if (!this.initialized && this.lazyInitialized) {
            try {
                await this.initializeService();
                this.initialized = true;
            } catch (error) {
                console.warn('Quick initialization failed for getActivePatients:', error);
            }
        }

        try {
            if (!userId) {
                return []; // Return empty array for resilience instead of throwing
            }
            
            // Directly initialize adapter if needed
            if (!this.initialized && !this.storageAdapter.isInitialized?.()) {
                try {
                    await this.storageAdapter.initialize();
                } catch (error) {
                    console.warn('Resilient adapter initialization failed:', error);
                }
            }
            
            const patients = await this.storageAdapter.getActivePatients(userId);
            
            // Use storageMapper for consistent transformation
            const storageMapper = MapperFactory.getStorageMapper('patient');
            return patients.map(patient => 
                storageMapper.toDomain(patient.id.valueOf(), patient)
            );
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

// Initialize the service in the background using the new lazy initialization approach
// This will be much more efficient than the previous implementation
(async () => {
  // No need to explicitly call initialization here since getInstance() starts lazy initialization
  // and other optimizations will handle the rest as needed
})();