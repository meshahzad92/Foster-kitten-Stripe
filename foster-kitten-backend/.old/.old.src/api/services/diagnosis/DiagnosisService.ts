/**
 * File: DiagnosisService.ts
 * Path: src/api/services/diagnosis
 */

import { BaseService } from '@/api/services/common/BaseService';
import { IDiagnosisStorageAdapter } from '@/api/interfaces/storage/IDiagnosisStorageAdapter';
import { FirestoreDiagnosisAdapter } from '@/api/adapters/storage/firestore/FirestoreDiagnosisAdapter';
import {
  Diagnosis,
  DiagnosisId,
  NewDiagnosisData,
  createDiagnosisId,
  DiagnosisError,
  DiagnosisErrorCodes
} from '@/domain/diagnosis';
import { PatientId } from '@/domain/patient';
import type { ServiceResponse } from '@/api/services/common/BaseService';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import { ServiceOperationError } from '@/api/services/common/BaseService';

/**
 * Service for managing patient diagnoses
 */
export class DiagnosisService extends BaseService {
  private static instance: DiagnosisService;
  private storageAdapter: IDiagnosisStorageAdapter;
  private initializationPromise: Promise<void> | null = null;
  
  private constructor() {
    super('DiagnosisService');
    this.storageAdapter = new FirestoreDiagnosisAdapter();
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): DiagnosisService {
    if (!DiagnosisService.instance) {
      DiagnosisService.instance = new DiagnosisService();
    }
    return DiagnosisService.instance;
  }

  /**
   * Health check for the service
   */
  public override async healthCheck(): Promise<boolean> {
    try {
      return await this.storageAdapter.checkConnection();
    } catch (error) {
      console.error('DiagnosisService health check failed:', error);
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
        console.log('DiagnosisService initialized successfully');
        return;
      } catch (error) {
        console.error('DiagnosisService initialization failed:', error);
        // Reset promise so initialization can be attempted again
        this.initializationPromise = null;
        throw new ServiceOperationError(
          'Diagnosis',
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
  
  /**
   * Initialize the service
   */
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
   */
  protected override async ensureInitialized(): Promise<void> {
    if (this.initialized) return;
    
    try {
      await this.initialize();
    } catch (error) {
      throw new ServiceOperationError(
        'Diagnosis',
        `Failed to initialize service: ${error instanceof Error ? error.message : String(error)}`,
        'INITIALIZATION_FAILED',
        error
      );
    }
    
    if (!this.initialized) {
      throw new ServiceOperationError(
        'Diagnosis',
        'Failed to initialize properly',
        'INITIALIZATION_FAILED'
      );
    }
  }

  /**
   * Get a diagnosis by ID
   */
  async getDiagnosis(
    userId: string, 
    patientId: string | PatientId, 
    diagnosisId: string | DiagnosisId
  ): Promise<Diagnosis> {
    await this.ensureInitialized();
    
    if (!userId) {
      throw new ServiceOperationError(
        'Diagnosis',
        'Authentication required',
        'AUTH_REQUIRED'
      );
    }
    
    try {
      // Convert IDs to proper types if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = typeof diagnosisId === 'string' ? createDiagnosisId(diagnosisId) : diagnosisId;
      
      return await this.storageAdapter.getDiagnosis(userId, typedPatientId, typedDiagnosisId);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all diagnoses for a patient
   */
  async getDiagnoses(userId: string, patientId: string | PatientId): Promise<Diagnosis[]> {
    await this.ensureInitialized();
    
    if (!userId) {
      return []; // Return empty array for resilience
    }
    
    try {
      // Convert ID to proper type if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      
      return await this.storageAdapter.getDiagnoses(userId, typedPatientId);
    } catch (error) {
      console.error('Error getting diagnoses:', error);
      return []; // Return empty array for resilience
    }
  }

  /**
   * Get active diagnoses for a patient
   */
  async getActiveDiagnoses(userId: string, patientId: string | PatientId): Promise<Diagnosis[]> {
    await this.ensureInitialized();
    
    if (!userId) {
      return []; // Return empty array for resilience
    }
    
    try {
      // Convert ID to proper type if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      
      return await this.storageAdapter.getActiveDiagnoses(userId, typedPatientId);
    } catch (error) {
      console.error('Error getting active diagnoses:', error);
      return []; // Return empty array for resilience
    }
  }

  /**
   * Create a new diagnosis
   */
  async createDiagnosis(userId: string, data: NewDiagnosisData): Promise<Diagnosis> {
    await this.ensureInitialized();
    
    if (!userId) {
      throw new ServiceOperationError(
        'Diagnosis',
        'Authentication required',
        'AUTH_REQUIRED'
      );
    }
    
    try {
      return await this.storageAdapter.createDiagnosis(userId, data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update an existing diagnosis
   */
  async updateDiagnosis(
    userId: string,
    patientId: string | PatientId,
    diagnosisId: string | DiagnosisId,
    updates: Partial<Diagnosis>
  ): Promise<void> {
    await this.ensureInitialized();
    
    if (!userId) {
      throw new ServiceOperationError(
        'Diagnosis',
        'Authentication required: missing user ID',
        'AUTH_REQUIRED'
      );
    }
    
    try {
      // Convert IDs to proper types if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = typeof diagnosisId === 'string' ? createDiagnosisId(diagnosisId) : diagnosisId;
      
      await this.storageAdapter.updateDiagnosis(userId, typedPatientId, typedDiagnosisId, updates);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete a diagnosis
   */
  async deleteDiagnosis(
    userId: string,
    patientId: string | PatientId,
    diagnosisId: string | DiagnosisId
  ): Promise<void> {
    await this.ensureInitialized();
    
    if (!userId) {
      throw new ServiceOperationError(
        'Diagnosis',
        'Authentication required: missing user ID',
        'AUTH_REQUIRED'
      );
    }
    
    try {
      // Convert IDs to proper types if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = typeof diagnosisId === 'string' ? createDiagnosisId(diagnosisId) : diagnosisId;
      
      await this.storageAdapter.deleteDiagnosis(userId, typedPatientId, typedDiagnosisId);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get diagnoses by category
   */
  async getDiagnosesByCategory(
    userId: string,
    patientId: string | PatientId,
    category: string
  ): Promise<Diagnosis[]> {
    await this.ensureInitialized();
    
    if (!userId) {
      return []; // Return empty array for resilience
    }
    
    try {
      // Convert ID to proper type if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      
      return await this.storageAdapter.getDiagnosesByCategory(userId, typedPatientId, category);
    } catch (error) {
      console.error('Error getting diagnoses by category:', error);
      return []; // Return empty array for resilience
    }
  }

  /**
   * Get diagnoses by status
   */
  async getDiagnosesByStatus(
    userId: string,
    patientId: string | PatientId,
    status: string
  ): Promise<Diagnosis[]> {
    await this.ensureInitialized();
    
    if (!userId) {
      return []; // Return empty array for resilience
    }
    
    try {
      // Convert ID to proper type if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      
      return await this.storageAdapter.getDiagnosesByStatus(userId, typedPatientId, status);
    } catch (error) {
      console.error('Error getting diagnoses by status:', error);
      return []; // Return empty array for resilience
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
    
    if (error instanceof DiagnosisError) {
      // Convert domain errors to service errors
      return new ServiceOperationError(
        'Diagnosis',
        error.message,
        error.code,
        error.details
      );
    }
    
    // Use BaseService's error handling, but wrap in our specific error type
    if (error instanceof Error) {
      return new ServiceOperationError(
        'Diagnosis',
        error.message,
        'DIAGNOSIS_SERVICE_ERROR',
        error
      );
    } else {
      return new ServiceOperationError(
        'Diagnosis',
        String(error),
        'DIAGNOSIS_SERVICE_ERROR',
        error
      );
    }
  }
}

// Create singleton instance
export const diagnosisService = DiagnosisService.getInstance();

// Initialize the service in the background, but don't block
(async () => {
  try {
    await diagnosisService.initialize();
  } catch (error) {
    console.error('Failed to initialize DiagnosisService in background:', error);
  }
})();