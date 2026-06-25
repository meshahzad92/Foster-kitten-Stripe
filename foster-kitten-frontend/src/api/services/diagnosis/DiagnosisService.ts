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
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';
import { createISO8601Date } from '@/domain/shared/DateType';

/**
 * Service for managing patient diagnoses
 */
export class DiagnosisService extends BaseService {
  private static instance: DiagnosisService;
  private storageAdapter: IDiagnosisStorageAdapter;
  private initializationPromise: Promise<void> | null = null;
  private lazyInitialized = false;
  private lazyInitializationPromise: Promise<void> | null = null;
  private mockDiagnoses: Map<string, Diagnosis[]> = new Map(); // Store mock diagnoses per patient
  private mockIdCounter = 1; // Counter for unique mock IDs
  
  private constructor() {
    super('DiagnosisService');
    this.storageAdapter = new FirestoreDiagnosisAdapter();
    // Start lazy initialization in the background
    this.startLazyInitialization();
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
        console.log('DiagnosisService lazy initialization completed');
      } catch (error) {
        console.warn('DiagnosisService lazy initialization failed:', error);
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
          console.log('DiagnosisService using completed lazy initialization');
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
          console.log('DiagnosisService waiting for auth (with shorter timeout)');
          await firebaseServiceManager.waitForAuth(3000).catch(err => {
            console.warn('Auth wait timed out, continuing without auth:', err);
          });
        }
        
        // Complete initialization of service components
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
   * Generate a unique mock diagnosis ID
   */
  private generateMockDiagnosisId(): string {
    return `example-diagnosis-${this.mockIdCounter++}`;
  }

  /**
   * Check if a diagnosis ID already exists for a patient
   */
  private diagnosisIdExists(patientId: string, diagnosisId: string): boolean {
    const diagnoses = this.mockDiagnoses.get(patientId) || [];
    return diagnoses.some(d => d.id.valueOf() === diagnosisId);
  }

  /**
   * Initialize mock diagnosis for example patient
   */
  private initializeMockDiagnosis(patientId: string): void {
    if (this.mockDiagnoses.has(patientId)) return;
    
    const today = new Date();
    const diagnosisDate = new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000); // 10 days ago
    
    const mockDiagnosis: Diagnosis = {
      id: createDiagnosisId(this.generateMockDiagnosisId()),
      patientId: patientId as PatientId,
      name: 'Feline Calicivirus (FCV)',
      category: 'infectious',
      status: 'active',
      severity: 'moderate',
      diagnosisDate: createISO8601Date(diagnosisDate.toISOString()),
      symptoms: [
        {
          description: 'Sneezing and nasal discharge',
          severity: 'moderate',
          notes: 'Clear to yellowish discharge, frequent sneezing episodes'
        },
        {
          description: 'Oral ulcers',
          severity: 'mild',
          notes: 'Small ulcers on tongue, some difficulty eating'
        },
        {
          description: 'Conjunctivitis',
          severity: 'mild',
          notes: 'Mild eye redness and discharge'
        }
      ],
      possibleCauses: [
        'Feline calicivirus infection',
        'Stress from environment change',
        'Weakened immune system due to young age'
      ],
      medications: [
        {
          name: 'L-Lysine',
          dosage: '250mg',
          frequency: 'Twice daily',
          duration: '2 weeks',
          notes: 'Helps support immune system'
        },
        {
          name: 'Eye drops (Terramycin)',
          dosage: '1 drop each eye',
          frequency: 'Three times daily',
          duration: '7 days',
          notes: 'For conjunctivitis'
        }
      ],
      treatmentProtocol: {
        description: 'Supportive care for viral infection',
        instructions: 'Keep kitten warm, ensure adequate nutrition, monitor symptoms closely',
        duration: '2-3 weeks',
        followUpRequired: true,
        notes: 'Schedule follow-up if symptoms worsen or do not improve within 7 days'
      },
      notes: 'Kitten presenting with classic FCV symptoms. Started supportive treatment. Monitor eating and drinking closely.',
      veterinarianName: 'Dr. Foster',
      metadata: {
        createdAt: createISO8601Date(diagnosisDate.toISOString()),
        updatedAt: createISO8601Date(new Date().toISOString()),
        version: 1
      }
    };
    
    this.mockDiagnoses.set(patientId, [mockDiagnosis]);
  }

  /**
   * Get all diagnoses for a patient
   */
  async getDiagnoses(userId: string, patientId: string | PatientId): Promise<Diagnosis[]> {
    const patientIdString = typeof patientId === 'string' ? patientId : String(patientId);
    
    // Check if this is the example patient
    if (isExamplePatient(patientIdString)) {
      this.initializeMockDiagnosis(patientIdString);
      return this.mockDiagnoses.get(patientIdString) || [];
    }
    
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
    const patientIdString = typeof patientId === 'string' ? patientId : String(patientId);
    
    // Check if this is the example patient
    if (isExamplePatient(patientIdString)) {
      this.initializeMockDiagnosis(patientIdString);
      const allDiagnoses = this.mockDiagnoses.get(patientIdString) || [];
      return allDiagnoses.filter(diagnosis => diagnosis.status === 'active');
    }
    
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
    const patientIdString = data.patientId.valueOf();
    
    // Check if this is the example patient
    if (isExamplePatient(patientIdString)) {
      this.initializeMockDiagnosis(patientIdString);
      
      // Create a mock diagnosis with the provided data
      const now = new Date();
      let newId: string;
      do {
        newId = this.generateMockDiagnosisId();
      } while (this.diagnosisIdExists(patientIdString, newId));
      
      const mockDiagnosis: Diagnosis = {
        id: createDiagnosisId(newId),
        patientId: data.patientId,
        name: data.name,
        category: data.category,
        secondaryCategories: data.secondaryCategories,
        status: data.status,
        severity: data.severity,
        diagnosisDate: createISO8601Date(data.diagnosisDate),
        resolutionDate: data.resolutionDate ? createISO8601Date(data.resolutionDate) : undefined,
        symptoms: data.symptoms.map(symptom => ({
          ...symptom,
          onsetDate: (symptom as any).onsetDate ? createISO8601Date((symptom as any).onsetDate) : undefined
        })),
        possibleCauses: data.possibleCauses,
        medications: data.medications,
        treatmentProtocol: data.treatmentProtocol ? {
          ...data.treatmentProtocol,
          medications: data.medications || []
        } : undefined,
        notes: data.notes,
        veterinarianName: data.veterinarianName,
        metadata: {
          createdAt: createISO8601Date(now.toISOString()),
          updatedAt: createISO8601Date(now.toISOString()),
          version: 1
        }
      };
      
      // Add to mock storage
      const existingDiagnoses = this.mockDiagnoses.get(patientIdString) || [];
      existingDiagnoses.push(mockDiagnosis);
      this.mockDiagnoses.set(patientIdString, existingDiagnoses);
      
      return mockDiagnosis;
    }
    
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
    const patientIdString = typeof patientId === 'string' ? patientId : String(patientId);
    const diagnosisIdString = typeof diagnosisId === 'string' ? diagnosisId : String(diagnosisId);
    
    // Check if this is the example patient
    if (isExamplePatient(patientIdString)) {
      this.initializeMockDiagnosis(patientIdString);
      
      const diagnoses = this.mockDiagnoses.get(patientIdString) || [];
      const diagnosisIndex = diagnoses.findIndex(d => d.id.valueOf() === diagnosisIdString);
      
      if (diagnosisIndex !== -1) {
        // Update the diagnosis
        const updatedDiagnosis = {
          ...diagnoses[diagnosisIndex],
          ...updates,
          metadata: {
            ...diagnoses[diagnosisIndex].metadata,
            updatedAt: createISO8601Date(new Date().toISOString()),
            version: diagnoses[diagnosisIndex].metadata.version + 1
          }
        };
        
        diagnoses[diagnosisIndex] = updatedDiagnosis;
        this.mockDiagnoses.set(patientIdString, diagnoses);
      }
      return;
    }
    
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
    const patientIdString = typeof patientId === 'string' ? patientId : String(patientId);
    const diagnosisIdString = typeof diagnosisId === 'string' ? diagnosisId : String(diagnosisId);
    
    // Check if this is the example patient
    if (isExamplePatient(patientIdString)) {
      this.initializeMockDiagnosis(patientIdString);
      
      const diagnoses = this.mockDiagnoses.get(patientIdString) || [];
      const filteredDiagnoses = diagnoses.filter(d => d.id.valueOf() !== diagnosisIdString);
      this.mockDiagnoses.set(patientIdString, filteredDiagnoses);
      return;
    }
    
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
    const patientIdString = typeof patientId === 'string' ? patientId : String(patientId);
    
    // Check if this is the example patient
    if (isExamplePatient(patientIdString)) {
      this.initializeMockDiagnosis(patientIdString);
      const allDiagnoses = this.mockDiagnoses.get(patientIdString) || [];
      return allDiagnoses.filter(diagnosis => 
        diagnosis.category === category || 
        diagnosis.secondaryCategories?.includes(category as any)
      );
    }
    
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

// No need to explicitly call initialization here since getInstance() now starts lazy initialization
// and other optimizations will handle the rest as needed