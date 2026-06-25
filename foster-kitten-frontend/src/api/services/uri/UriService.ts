/**
 * File: UriService.ts
 * Path: src/api/services/uri
 */

// src/api/services/uri/UriService.ts

import { BaseService, ServiceOperationError } from '@/api/services/common/BaseService';
import { IUriService } from '@/api/interfaces/IUriService';
import type { IUriStorageAdapter } from '@/api/interfaces/storage/IUriStorageAdapter';
import { firestoreUriAdapter } from '@/api/adapters/storage/firestore/FirestoreUriAdapter';
import type { UriEntry } from '@/domain/progress/uri/entry';
import type { UriEntryUI, UriSymptomAssessmentUI } from '@/types/core/progress';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { userQuotaService, QuotaError } from '@/api/services/quota/UserQuotaService';
import { MapperFactory } from '@/api/factories/MapperFactory';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import type { 
  UriSymptomType, 
  UriSeverityScore, 
  UriCareRecommendation 
} from '@/domain/progress/uri/types';
import type { UriStatistics } from '@/domain/progress/uri/uri.types';
import { 
  calculateHighestScore, 
  determineCareRecommendation 
} from '@/domain/progress/uri/entry';
import { createServiceResponse, type ServiceResponse } from '@/types/shared/responses';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';

/**
 * URI-specific error class
 */
export class UriError extends ServiceOperationError {
  constructor(
    message: string,
    code: string,
    originalError?: unknown
  ) {
    super('Uri', message, `URI_${code}`, originalError);
    this.name = 'UriError';
  }
}

/**
 * Service for managing URI symptom entries
 * Implements IUriService interface
 * Handles all business logic related to URI symptom tracking
 */
export class UriService extends BaseService implements IUriService {
  private static instance: UriService;
  private storageAdapter: IUriStorageAdapter;
  private initializationPromise: Promise<void> | null = null;
  private lazyInitialized = false;
  private lazyInitializationPromise: Promise<void> | null = null;

  private constructor() {
    super('UriService');
    this.storageAdapter = firestoreUriAdapter;
    // Start lazy initialization in the background
    this.startLazyInitialization();
  }

  static getInstance(): UriService {
    if (!UriService.instance) {
      UriService.instance = new UriService();
    }
    return UriService.instance;
  }

  public override async healthCheck(): Promise<boolean> {
    try {
      return await this.storageAdapter.checkConnection();
    } catch (error) {
      console.error('URI service health check failed:', error);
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
        console.log('UriService lazy initialization completed');
      } catch (error) {
        console.warn('UriService lazy initialization failed:', error);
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
          console.log('UriService using completed lazy initialization');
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
          console.log('UriService waiting for auth (with shorter timeout)');
          await firebaseServiceManager.waitForAuth(3000).catch(err => {
            console.warn('Auth wait timed out, continuing without auth:', err);
          });
        }
        
        // Complete initialization of service components
        await this.initializeService();
        
        this.initialized = true;
        console.log('UriService initialized successfully');
        return;
      } catch (error) {
        console.error('UriService initialization failed:', error);
        // Reset promise so initialization can be attempted again
        this.initializationPromise = null;
        throw this.handleError(error);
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
      
      throw new UriError(
        `Failed to initialize service: ${error instanceof Error ? error.message : String(error)}`,
        'INITIALIZATION_FAILED',
        error
      );
    }
    
    if (!this.initialized) {
      throw new UriError(
        'Failed to initialize properly',
        'INITIALIZATION_FAILED'
      );
    }
  }

  protected override handleError(error: unknown): UriError {
    const timestamp = createISO8601Date(new Date().toISOString());
    if (error instanceof Error) {
      return new UriError(error.message, error.name, error);
    }
    return new UriError(String(error), 'UNKNOWN_ERROR', error);
  }

  /**
   * Add a new URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data URI entry data
   * @returns ServiceResponse containing the created entry
   */
  public async addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<UriEntryUI>
  ): Promise<ServiceResponse<UriEntryUI>> {
    // Don't add entries for example patient to Firebase
    if (isExamplePatient(patientId)) {
      const mockEntry: UriEntryUI = {
        id: `example-uri-${Date.now()}`,
        patientId,
        date: data.date || createISO8601Date(new Date().toISOString()),
        time: data.time || '12:00',
        type: 'uri',
        symptoms: data.symptoms || [],
        notes: data.notes || '',
        highestScore: data.highestScore || 1,
        careRecommendation: data.careRecommendation || 'monitor'
      };
      return createServiceResponse(mockEntry);
    }
    
    try {
      this.ensureInitialized();

      // Check user quota
      try {
        await userQuotaService.incrementEntryCount(userId);
      } catch (error) {
        if (error instanceof QuotaError && error.code === 'QUOTA_LIMIT_REACHED') {
          throw error;
        }
        console.error('Quota check error:', error);
      }

      // Validate entry type
      if (data.type !== 'uri') {
        throw new UriError(
          'Invalid entry type - must be uri',
          'INVALID_TYPE'
        );
      }
      
      // Make sure we have at least one symptom assessment
      if (!data.symptoms || data.symptoms.length === 0) {
        throw new UriError(
          'URI entry must have at least one symptom assessment',
          'MISSING_SYMPTOMS'
        );
      }
      
      // Calculate highest score and care recommendation if not provided
      let highestScore = data.highestScore;
      let careRecommendation = data.careRecommendation;
      
      if (!highestScore && data.symptoms) {
        highestScore = calculateHighestScore(data.symptoms);
      }
      
      if (!careRecommendation && highestScore) {
        careRecommendation = determineCareRecommendation(highestScore);
      }
      
      // Convert UI entry to domain entry using the mapper
      const uiEntryWithCalculated: Partial<UriEntryUI> = {
        ...data,
        patientId,
        type: 'uri',
        highestScore,
        careRecommendation
      };
      
      // Use MapperFactory to get the mapper and convert UI model to domain model
      const uiMapper = MapperFactory.getUIMapper('uri');
      const domainEntry = uiMapper.partialToDomain(uiEntryWithCalculated);
      
      // Save to storage
      const savedEntry = await this.storageAdapter.addEntry(userId, patientId, domainEntry);
      
      // Convert back to UI model using MapperFactory
      return createServiceResponse(uiMapper.toUI(savedEntry));
    } catch (error) {
      // If there was an error and it's not a QuotaError, decrement the count
      if (!(error instanceof QuotaError)) {
        try {
          await userQuotaService.decrementEntryCount(userId);
        } catch (quotaError) {
          console.error('Error decrementing quota after failed entry:', quotaError);
        }
      }
      
      // Create empty URI entry to satisfy type requirements
      const emptyEntry: UriEntryUI = {
        id: '',
        patientId: '',
        date: '',
        time: '',
        type: 'uri',
        symptoms: [],
        highestScore: 1,
        careRecommendation: 'monitor'
      };
      
      if (error instanceof QuotaError) {
        return createServiceResponse(emptyEntry, {
          success: false,
          error: {
            code: error.code,
            message: error.message
          }
        });
      }
      
      const uriError = this.handleError(error);
      return createServiceResponse(emptyEntry, {
        success: false,
        error: {
          code: uriError.code,
          message: uriError.message
        }
      });
    }
  }

  /**
   * Get all URI entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns ServiceResponse containing array of URI entries
   */
  public async getEntries(
    userId: string,
    patientId: PatientId,
    options?: {
      startDate?: ISO8601Date;
      endDate?: ISO8601Date;
      symptomType?: UriSymptomType;
      severity?: UriSeverityScore;
    }
  ): Promise<ServiceResponse<UriEntryUI[]>> {
    try {
      // Check if this is the example patient
      if (isExamplePatient(patientId)) {
        // Return mock URI entries showing improvement over time
        const today = new Date();
        const mockEntries: UriEntryUI[] = [
          {
            id: 'example-uri-1',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString()),
            time: '16:00',
            type: 'uri',
            symptoms: [
              { symptomType: 'sneezing', score: 1, notes: 'Occasional sneezes' },
              { symptomType: 'nasalDischarge', score: 1, notes: 'Very mild clear discharge' },
              { symptomType: 'conjunctivitis', score: 1, notes: 'Slight redness, improving' }
            ],
            notes: 'Symptoms much improved, kitten more active',
            highestScore: 1,
            careRecommendation: 'monitor'
          },
          {
            id: 'example-uri-2',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000).toISOString()),
            time: '11:15',
            type: 'uri',
            symptoms: [
              { symptomType: 'sneezing', score: 2, notes: 'Frequent sneezing episodes' },
              { symptomType: 'nasalDischarge', score: 2, notes: 'Thick yellow discharge' },
              { symptomType: 'conjunctivitis', score: 2, notes: 'Moderate eye redness' }
            ],
            notes: 'Some improvement noted, continuing treatment',
            highestScore: 2,
            careRecommendation: 'vet-within-days'
          },
          {
            id: 'example-uri-3',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 13 * 24 * 60 * 60 * 1000).toISOString()),
            time: '09:30',
            type: 'uri',
            symptoms: [
              { symptomType: 'sneezing', score: 3, notes: 'Constant sneezing, very concerning' },
              { symptomType: 'nasalDischarge', score: 3, notes: 'Heavy green discharge, crusty' },
              { symptomType: 'conjunctivitis', score: 3, notes: 'Severe eye inflammation, discharge' }
            ],
            notes: 'Initial presentation - severe URI symptoms',
            highestScore: 3,
            careRecommendation: 'vet-within-hours'
          }
        ];
        
        // Apply filters if provided
        let filteredEntries = mockEntries;
        if (options?.symptomType) {
          filteredEntries = filteredEntries.filter(e => 
            e.symptoms.some(s => s.symptomType === options.symptomType)
          );
        }
        if (options?.severity) {
          filteredEntries = filteredEntries.filter(e => 
            e.symptoms.some(s => s.score === options.severity)
          );
        }
        
        return createServiceResponse(filteredEntries);
      }
      
      this.ensureInitialized();
    
      let entries: UriEntry[];
      
      // Apply different filters based on options
      if (options?.symptomType && options?.severity) {
        entries = await this.storageAdapter.getEntriesBySymptomSeverity(
          userId, 
          patientId, 
          options.symptomType,
          options.severity
        );
      } else if (options?.symptomType) {
        entries = await this.storageAdapter.getEntriesBySymptomType(
          userId, 
          patientId, 
          options.symptomType
        );
      } else if (options?.severity) {
        entries = await this.storageAdapter.getEntriesByOverallSeverity(
          userId, 
          patientId, 
          options.severity
        );
      } else if (options?.startDate && options?.endDate) {
        entries = await this.storageAdapter.getEntriesByDateRange(
          userId, 
          patientId, 
          options.startDate, 
          options.endDate
        );
      } else {
        entries = await this.storageAdapter.getEntries(userId, patientId);
      }
      
      // Sort by date (newest first) and time
      entries.sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return b.time.localeCompare(a.time);
      });
  
      // Use MapperFactory to get the mapper and convert domain entries to UI format
      const uiMapper = MapperFactory.getUIMapper('uri');
      return createServiceResponse(entries.map(entry => uiMapper.toUI(entry)));
    } catch (error) {
      const uriError = this.handleError(error);
      return createServiceResponse([], {
        success: false,
        error: {
          code: uriError.code,
          message: uriError.message
        }
      });
    }
  }

  /**
   * Update an existing URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @param updates Update data
   * @returns ServiceResponse with void result
   */
  public async updateEntry(
    userId: string,
    patientId: PatientId,
    entryId: string,
    updates: Partial<UriEntryUI>
  ): Promise<ServiceResponse<void>> {
    try {
      this.ensureInitialized();
    
      // Ensure it's a URI entry
      if (updates.type && updates.type !== 'uri') {
        throw new UriError(
          'Invalid entry type - must be uri',
          'INVALID_TYPE'
        );
      }
      
      // Use MapperFactory to get the mapper and convert UI updates to domain updates
      const uiMapper = MapperFactory.getUIMapper('uri');
      const domainUpdates = uiMapper.partialToDomain(updates);
      
      // If symptoms are being updated, recalculate highest score and care recommendation
      if (updates.symptoms) {
        domainUpdates.highestScore = calculateHighestScore(updates.symptoms);
        domainUpdates.careRecommendation = determineCareRecommendation(domainUpdates.highestScore);
      }
      
      // Update in storage
      await this.storageAdapter.updateEntry(userId, patientId, entryId, domainUpdates);
      
      return createServiceResponse(undefined);
    } catch (error) {
      console.error('Error updating URI entry:', error);
      const uriError = this.handleError(error);
      return createServiceResponse(undefined, {
        success: false,
        error: {
          code: uriError.code,
          message: uriError.message
        }
      });
    }
  }

  /**
   * Delete a URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @returns ServiceResponse with void result
   */
  public async deleteEntry(
    userId: string,
    patientId: PatientId,
    entryId: string
  ): Promise<ServiceResponse<void>> {
    try {
      this.ensureInitialized();

      // Delete from storage
      await this.storageAdapter.deleteEntry(userId, patientId, entryId);
      
      // Decrement the user's entry count
      try {
        await userQuotaService.decrementEntryCount(userId);
      } catch (error) {
        // Log but don't fail if quota update fails
        console.error('Error decrementing quota after entry deletion:', error);
      }
      
      return createServiceResponse(undefined);
    } catch (error) {
      const uriError = this.handleError(error);
      return createServiceResponse(undefined, {
        success: false,
        error: {
          code: uriError.code,
          message: uriError.message
        }
      });
    }
  }

  /**
   * Subscribe to URI entries for real-time updates
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param callback Callback for updates
   * @param onError Error handler
   * @returns Unsubscribe function
   */
  public subscribeToEntries(
    userId: string,
    patientId: PatientId,
    callback: (entries: UriEntryUI[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    this.ensureInitialized();
    
    // Use MapperFactory to get the mapper
    const uiMapper = MapperFactory.getUIMapper('uri');
    
    return this.storageAdapter.subscribeToEntries(
      userId,
      patientId,
      // Convert domain entries to UI format using the mapper before calling callback
      (entries: UriEntry[]) => callback(entries.map(entry => uiMapper.toUI(entry))),
      (error) => onError?.(this.handleError(error))
    );
  }

  /**
   * Get the latest URI entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns ServiceResponse containing latest URI entry or null
   */
  public async getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<UriEntryUI | null>> {
    try {
      this.ensureInitialized();

      const latestEntry = await this.storageAdapter.getLatestEntry(userId, patientId);
      
      if (!latestEntry) {
        return createServiceResponse(null);
      }
      
      // Use MapperFactory to get the mapper and convert to UI format
      const uiMapper = MapperFactory.getUIMapper('uri');
      return createServiceResponse(uiMapper.toUI(latestEntry));
    } catch (error) {
      const uriError = this.handleError(error);
      return createServiceResponse(null, {
        success: false,
        error: {
          code: uriError.code,
          message: uriError.message
        }
      });
    }
  }

  /**
   * Get URI statistics for analytics
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns ServiceResponse containing URI statistics
   */
  public async getUriStatistics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    count: number;
    latestEntry: UriEntryUI | null;
    symptomFrequency: Partial<Record<UriSymptomType, number>>;
    severityDistribution: Record<UriSeverityScore, number>;
    requiresVeterinaryCare: boolean;
    timeframeForCare: string | null;
  }>> {
    try {
      this.ensureInitialized();

      const stats = await this.storageAdapter.getUriStatistics(userId, patientId);
      
      // Use MapperFactory to get the mapper and convert the latest entry to UI format if it exists
      const uiMapper = MapperFactory.getUIMapper('uri');
      const latestEntryUI = stats.latestEntry ? uiMapper.toUI(stats.latestEntry) : null;
      
      // Create the UI response with the converted latest entry
      const uiStats = {
        count: stats.count,
        latestEntry: latestEntryUI,
        symptomFrequency: stats.symptomFrequency,
        severityDistribution: stats.severityDistribution,
        requiresVeterinaryCare: stats.requiresVeterinaryCare,
        timeframeForCare: stats.timeframeForCare
      };
      
      return createServiceResponse(uiStats);
    } catch (error) {
      const uriError = this.handleError(error);
      return createServiceResponse(
        {
          count: 0,
          latestEntry: null,
          symptomFrequency: {},
          severityDistribution: {
            1: 0,
            2: 0,
            3: 0,
            4: 0
          },
          requiresVeterinaryCare: false,
          timeframeForCare: null
        },
        {
          success: false,
          error: {
            code: uriError.code,
            message: uriError.message
          }
        }
      );
    }
  }

  /**
   * Analyze URI symptom trends over time
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns ServiceResponse containing URI trend analysis
   */
  public async analyzeUriTrends(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    symptomProgression: Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>;
    overallSeverityTrend: {date: string; score: UriSeverityScore}[];
    mostCommonSymptoms: {symptomType: UriSymptomType; count: number}[];
    mostSevereSymptoms: {symptomType: UriSymptomType; maxScore: UriSeverityScore}[];
  }>> {
    try {
      this.ensureInitialized();

      // Get all entries for analysis
      const entries = await this.storageAdapter.getEntries(userId, patientId);
      
      if (entries.length === 0) {
        return createServiceResponse({
          symptomProgression: {} as Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>,
          overallSeverityTrend: [],
          mostCommonSymptoms: [],
          mostSevereSymptoms: []
        });
      }

      // Sort entries by date (oldest first)
      const sortedEntries = [...entries].sort((a, b) => 
        a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
      );
      
      // Track progression of each symptom type
      const symptomProgression: Record<UriSymptomType, {date: string; score: UriSeverityScore}[]> = {} as Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>;
      
      // Track overall severity trend
      const overallSeverityTrend: {date: string; score: UriSeverityScore}[] = [];
      
      // Track symptom frequency and max severity
      const symptomFrequency: Record<UriSymptomType, number> = {} as Record<UriSymptomType, number>;
      const symptomMaxSeverity: Record<UriSymptomType, UriSeverityScore> = {} as Record<UriSymptomType, UriSeverityScore>;
      
      // Process each entry
      for (const entry of sortedEntries) {
        // Add to overall severity trend
        overallSeverityTrend.push({
          date: entry.date,
          score: entry.highestScore
        });
        
        // Process each symptom
        for (const symptom of entry.symptoms) {
          // Initialize progression array if needed
          if (!symptomProgression[symptom.symptomType]) {
            symptomProgression[symptom.symptomType] = [];
          }
          
          // Add to progression
          symptomProgression[symptom.symptomType].push({
            date: entry.date,
            score: symptom.score
          });
          
          // Update frequency
          symptomFrequency[symptom.symptomType] = (symptomFrequency[symptom.symptomType] || 0) + 1;
          
          // Update max severity
          if (!symptomMaxSeverity[symptom.symptomType] || symptom.score > symptomMaxSeverity[symptom.symptomType]) {
            symptomMaxSeverity[symptom.symptomType] = symptom.score;
          }
        }
      }
      
      // Calculate most common symptoms
      const mostCommonSymptoms = Object.entries(symptomFrequency)
        .map(([symptomType, count]) => ({
          symptomType: symptomType as UriSymptomType,
          count
        }))
        .sort((a, b) => b.count - a.count);
      
      // Calculate most severe symptoms
      const mostSevereSymptoms = Object.entries(symptomMaxSeverity)
        .map(([symptomType, maxScore]) => ({
          symptomType: symptomType as UriSymptomType,
          maxScore
        }))
        .sort((a, b) => b.maxScore - a.maxScore);
      
      return createServiceResponse({
        symptomProgression,
        overallSeverityTrend,
        mostCommonSymptoms,
        mostSevereSymptoms
      });
    } catch (error) {
      const uriError = this.handleError(error);
      return createServiceResponse(
        {
          symptomProgression: {} as Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>,
          overallSeverityTrend: [],
          mostCommonSymptoms: [],
          mostSevereSymptoms: []
        },
        {
          success: false,
          error: {
            code: uriError.code,
            message: uriError.message
          }
        }
      );
    }
  }
}

// Create and export singleton instance
export const uriService = UriService.getInstance();

// No need to explicitly call initialization here since getInstance() now starts lazy initialization
// and other optimizations will handle the rest as needed