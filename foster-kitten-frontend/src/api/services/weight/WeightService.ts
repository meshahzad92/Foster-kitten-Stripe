/**
 * File: WeightService.ts
 * Path: src/api/services/weight
 */

// src/api/services/weight/WeightService.ts

import { BaseService, ServiceOperationError } from '@/api/services/common/BaseService';
import type { IWeightStorageAdapter } from '@/api/interfaces/storage/IWeightStorageAdapter';
import { firestoreWeightAdapter } from '@/api/adapters/storage/firestore/FirestoreWeightAdapter';
import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
import type { GrowthEntryUI } from '@/types/core/progress';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { userQuotaService, QuotaError } from '@/api/services/quota/UserQuotaService';
import { weightAnalysisService } from '@/domain/progress/weight/WeightAnalysisService';
import { IWeightService } from '@/api/interfaces/core';
import { MapperFactory } from '@/api/factories/MapperFactory';
import { createServiceResponse, type ServiceResponse } from '@/types/shared/responses';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import { FirestoreAdapterError } from '@/api/adapters/storage/firestore/utils/FirestoreErrorHandler';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';

/**
 * Weight-specific error class with enhanced error details
 */
export class WeightError extends ServiceOperationError {
  readonly originalError?: unknown;
  readonly recovery?: string;
  readonly canRetry: boolean;
  readonly requiresAuth: boolean;
  
  constructor(
    message: string,
    code: string,
    originalError?: unknown,
    recovery?: string,
    canRetry = false,
    requiresAuth = false
  ) {
    super('Weight', message, `WEIGHT_${code}`, originalError);
    this.name = 'WeightError';
    this.originalError = originalError;
    this.recovery = recovery;
    this.canRetry = canRetry;
    this.requiresAuth = requiresAuth;
  }

  /**
   * Convert a FirestoreAdapterError to a WeightError
   */
  static fromFirestoreError(error: FirestoreAdapterError): WeightError {
    return new WeightError(
      error.message,
      error.code.toUpperCase(),
      error.originalError,
      error.recovery?.suggestion,
      error.recovery?.canRetry ?? false,
      error.recovery?.requiresAuth ?? false
    );
  }
}

/**
 * Service for managing weight/growth entries
 * Handles all business logic related to weight tracking
 */
export class WeightService extends BaseService implements IWeightService {
  private static instance: WeightService;
  private storageAdapter: IWeightStorageAdapter;
  private initializationPromise: Promise<void> | null = null;
  private lazyInitialized = false;
  private lazyInitializationPromise: Promise<void> | null = null;

  private constructor() {
    super('WeightService');
    this.storageAdapter = firestoreWeightAdapter;
    // Start lazy initialization in the background
    this.startLazyInitialization();
  }

  static getInstance(): WeightService {
    if (!WeightService.instance) {
      WeightService.instance = new WeightService();
    }
    return WeightService.instance;
  }

  public override async healthCheck(): Promise<boolean> {
    try {
      return await this.storageAdapter.checkConnection();
    } catch (error) {
      console.error('Weight service health check failed:', error);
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
        console.log('WeightService lazy initialization completed');
      } catch (error) {
        console.warn('WeightService lazy initialization failed:', error);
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
          console.log('WeightService using completed lazy initialization');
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
          console.log('WeightService waiting for auth (with shorter timeout)');
          await firebaseServiceManager.waitForAuth(3000).catch(err => {
            console.warn('Auth wait timed out, continuing without auth:', err);
          });
        }
        
        // Complete initialization of service components
        await this.initializeService();
        
        this.initialized = true;
        console.log('WeightService initialized successfully');
        return;
      } catch (error) {
        console.error('WeightService initialization failed:', error);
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
      
      throw new WeightError(
        `Failed to initialize service: ${error instanceof Error ? error.message : String(error)}`,
        'INITIALIZATION_FAILED',
        error
      );
    }
    
    if (!this.initialized) {
      throw new WeightError(
        'Failed to initialize properly',
        'INITIALIZATION_FAILED'
      );
    }
  }

  protected override handleError(error: unknown): WeightError {
    // Convert Firestore adapter errors to service-level errors
    if (error instanceof FirestoreAdapterError) {
      return WeightError.fromFirestoreError(error);
    }
    
    // Handle quota errors
    if (error instanceof QuotaError) {
      return new WeightError(
        error.message,
        error.code,
        error,
        'Please check your subscription status or remove unused entries.',
        false,
        false
      );
    }

    // Generic error handling
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new WeightError(
      errorMessage,
      'UNKNOWN_ERROR',
      error
    );
  }

  /**
   * Subscribe to weight entries for real-time updates
   * This implementation uses the safe subscription pattern to ensure
   * proper initialization before setting up Firestore listeners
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
    callback: (entries: GrowthEntryUI[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    // Use the FirebaseServiceManager's safe subscription helper
    return firebaseServiceManager.createSafeSubscription<GrowthEntryUI>(
      this, 
      userId,
      patientId,
      // Fix the parameter type mismatch by casting patientId to a compatible type
      (userId: string, patientId: string | PatientId, callback: (entries: GrowthEntryUI[]) => void, onError?: (error: Error) => void) => 
        this.createSubscription(userId, patientId, callback, onError),
      callback,
      // Wrap adapter errors with our service error type
      (error) => {
        if (onError) {
          onError(this.handleError(error));
        }
      }
    );
  }

  /**
   * Internal method to create the actual subscription after initialization
   * This is called by the safe subscription utility once initialization is complete
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param callback Callback for UI entries
   * @param onError Error handler
   * @returns Unsubscribe function
   */
  private createSubscription(
    userId: string,
    patientId: string | PatientId,
    callback: (entries: GrowthEntryUI[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    // Get UI mapper for conversion
    const uiMapper = MapperFactory.getUIMapper('weight');
    
    // Forward to the adapter's subscription method
    return this.storageAdapter.subscribeToEntries(
      userId,
      patientId,
      // Convert domain entries to UI format before calling callback
      (entries: GrowthEntry[]) => {
        try {
          const entriesUI = entries.map(entry => uiMapper.toUI(entry)) as GrowthEntryUI[];
          callback(entriesUI);
        } catch (error) {
          if (onError) onError(this.handleError(error));
        }
      },
      (error) => onError?.(this.handleError(error))
    );
  }

  /**
   * Add a new weight entry with enhanced error handling
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data Weight entry data
   * @returns The created entry with service response
   */
  public async addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<GrowthEntryUI>
  ): Promise<ServiceResponse<GrowthEntryUI>> {
    // Don't add entries for example patient to Firebase
    if (isExamplePatient(patientId)) {
      const mockEntry: GrowthEntryUI = {
        id: `example-weight-${Date.now()}`,
        patientId,
        date: data.date || createISO8601Date(new Date().toISOString()),
        time: data.time || '12:00',
        type: 'growth',
        weight: data.weight || 0,
        weightUnit: data.weightUnit || 'g',
        growthNotes: data.growthNotes || ''
      };
      return createServiceResponse(mockEntry);
    }
    
    try {
      this.ensureInitialized();

      // Validate that weight is provided (allow 0 as a valid weight)
      if (data.weight === null || data.weight === undefined) {
        throw new WeightError(
          'Weight is required and cannot be empty',
          'INVALID_WEIGHT',
          null,
          'Please enter a valid weight before saving the entry.'
        );
      }

      // Check user quota
      try {
        await userQuotaService.incrementEntryCount(userId);
      } catch (error) {
        if (error instanceof QuotaError && error.code === 'QUOTA_LIMIT_REACHED') {
          throw error;
        }
        console.error('Quota check error:', error);
      }

      // Convert UI entry to domain entry using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('weight');
      const domainEntry = uiMapper.partialToDomain(data) as GrowthEntry;
      
      // Ensure it's a growth entry
      if (domainEntry.type !== 'growth') {
        throw new WeightError(
          'Invalid entry type - must be growth',
          'INVALID_TYPE',
          null,
          'Please check that you are creating a valid growth entry.'
        );
      }
      
      // Save to storage
      const savedEntry = await this.storageAdapter.addEntry(userId, patientId, domainEntry);
      
      // Convert back to UI format using MapperFactory
      const resultUI = uiMapper.toUI(savedEntry) as GrowthEntryUI;
      
      return createServiceResponse(resultUI);
    } catch (error) {
      // If there was an error and it's not a QuotaError, decrement the count
      if (!(error instanceof QuotaError)) {
        try {
          await userQuotaService.decrementEntryCount(userId);
        } catch (quotaError) {
          console.error('Error decrementing quota after failed entry:', quotaError);
        }
      }
      
      // Create empty growth entry to satisfy type requirements
      const emptyEntry: GrowthEntryUI = {
        id: '',
        patientId: '',
        date: '',
        time: '',
        type: 'growth',
        weight: 0,
        weightUnit: 'oz',
        growthNotes: ''
      };
      
      // Handle errors with recovery suggestions
      const weightError = this.handleError(error);
      
      return createServiceResponse(emptyEntry, {
        success: false,
        error: {
          code: weightError.code,
          message: weightError.message,
          recovery: weightError.recovery,
          canRetry: weightError.canRetry
        }
      });
    }
  }

  /**
   * Get all weight entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns Array of weight entries
   */
  public async getEntries(
    userId: string,
    patientId: PatientId,
    options?: {
      startDate?: ISO8601Date;
      endDate?: ISO8601Date;
    }
  ): Promise<ServiceResponse<GrowthEntryUI[]>> {
    try {
      // Check if this is the example patient
      if (isExamplePatient(patientId)) {
        // Return mock weight entries for example patient
        const today = new Date();
        const mockEntries: GrowthEntryUI[] = [
          {
            id: 'example-weight-1',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()),
            time: '09:00',
            type: 'growth',
            weight: 850,
            weightUnit: 'g',
            growthNotes: 'Healthy weight gain, eating well'
          },
          {
            id: 'example-weight-2',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString()),
            time: '09:30',
            type: 'growth',
            weight: 805,
            weightUnit: 'g',
            growthNotes: 'Good appetite, active kitten'
          },
          {
            id: 'example-weight-3',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString()),
            time: '10:00',
            type: 'growth',
            weight: 750,
            weightUnit: 'g',
            growthNotes: 'Initial weight at intake'
          }
        ];
        
        return createServiceResponse(mockEntries);
      }
      
      this.ensureInitialized();
    
      let entries: GrowthEntry[];
      
      // Get entries with optional date filtering
      if (options?.startDate && options?.endDate) {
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
  
      // Convert domain entries to UI format using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('weight');
      const entriesUI = entries.map(entry => uiMapper.toUI(entry)) as GrowthEntryUI[];
      
      return createServiceResponse(entriesUI);
    } catch (error) {
      const weightError = this.handleError(error);
      return createServiceResponse([], {
        success: false,
        error: {
          code: weightError.code,
          message: weightError.message
        }
      });
    }
  }

  /**
   * Update an existing weight entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @param updates Update data
   */
  public async updateEntry(
    userId: string,
    patientId: PatientId,
    entryId: string,
    updates: Partial<GrowthEntryUI>
  ): Promise<ServiceResponse<void>> {
    try {
      this.ensureInitialized();
    
      // Convert updates to domain format using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('weight');
      const domainUpdates = uiMapper.partialToDomain(updates) as Partial<GrowthEntry>;
      
      // Ensure it's a growth entry
      if (domainUpdates.type && domainUpdates.type !== 'growth') {
        throw new WeightError(
          'Invalid entry type - must be growth',
          'INVALID_TYPE'
        );
      }
      
      // Update in storage
      await this.storageAdapter.updateEntry(userId, patientId, entryId, domainUpdates);
      
      return createServiceResponse(undefined);
    } catch (error) {
      const weightError = this.handleError(error);
      return createServiceResponse(undefined, {
        success: false,
        error: {
          code: weightError.code,
          message: weightError.message
        }
      });
    }
  }

  /**
   * Delete a weight entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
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
      const weightError = this.handleError(error);
      return createServiceResponse(undefined, {
        success: false,
        error: {
          code: weightError.code,
          message: weightError.message
        }
      });
    }
  }

  /**
   * Get the latest weight entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Latest weight entry or null
   */
  public async getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<GrowthEntryUI | null>> {
    try {
      this.ensureInitialized();

      const latestEntry = await this.storageAdapter.getLatestEntry(userId, patientId);
      
      if (!latestEntry) {
        return createServiceResponse(null);
      }
      
      // Convert to UI format using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('weight');
      const entryUI = uiMapper.toUI(latestEntry) as GrowthEntryUI;
      
      return createServiceResponse(entryUI);
    } catch (error) {
      const weightError = this.handleError(error);
      return createServiceResponse(null, {
        success: false,
        error: {
          code: weightError.code,
          message: weightError.message
        }
      });
    }
  }

  /**
   * Get weight statistics for analytics
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Weight statistics
   */
  public async getWeightStatistics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    count: number;
    earliest: GrowthEntryUI | null;
    latest: GrowthEntryUI | null;
    averageGain: number | null;
  }>> {
    try {
      this.ensureInitialized();

      const stats = await this.storageAdapter.getWeightStatistics(userId, patientId);
      
      // Convert entries to UI format using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('weight');
      
      const result = {
        count: stats.count,
        earliest: stats.earliest ? uiMapper.toUI(stats.earliest) as GrowthEntryUI : null,
        latest: stats.latest ? uiMapper.toUI(stats.latest) as GrowthEntryUI : null,
        averageGain: stats.averageGain
      };
      
      return createServiceResponse(result);
    } catch (error) {
      const weightError = this.handleError(error);
      return createServiceResponse(
        {
          count: 0,
          earliest: null,
          latest: null,
          averageGain: null
        }, 
        {
          success: false,
          error: {
            code: weightError.code,
            message: weightError.message
          }
        }
      );
    }
  }

  /**
   * Analyze weight trends for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Weight trend analysis
   */
  public async analyzeWeightTrends(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    weightByWeek: { week: string; averageWeight: number }[];
    growthRate: number | null;
    isGrowthNormal: boolean | null;
  }>> {
    try {
      this.ensureInitialized();

      // Get all entries for analysis
      const entries = await this.storageAdapter.getEntries(userId, patientId);
      
      if (entries.length < 2) {
        return createServiceResponse({
          weightByWeek: [],
          growthRate: null,
          isGrowthNormal: null
        });
      }

      // Convert to UI entries for analysis service
      const uiMapper = MapperFactory.getUIMapper('weight');
      const uiEntries = entries.map(entry => uiMapper.toUI(entry)) as GrowthEntryUI[];
      
      // Group by week (simplified implementation - would need more robust logic in production)
      const weekMap = new Map<string, { total: number; count: number }>();
      
      for (const entry of entries) {
        const date = new Date(entry.date);
        const year = date.getFullYear();
        const weekNumber = Math.floor((date.getTime() - new Date(year, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1;
        const weekKey = `${year}-W${weekNumber}`;
        
        if (!weekMap.has(weekKey)) {
          weekMap.set(weekKey, { total: 0, count: 0 });
        }
        
        const weekData = weekMap.get(weekKey)!;
        weekData.total += entry.weight;
        weekData.count += 1;
      }
      
      const weightByWeek = Array.from(weekMap.entries())
        .map(([week, data]) => ({
          week,
          averageWeight: data.total / data.count
        }))
        .sort((a, b) => a.week.localeCompare(b.week));
      
      // Calculate growth rate (simplified)
      const sortedEntries = [...entries].sort((a, b) => a.date.localeCompare(b.date));
      const firstEntry = sortedEntries[0];
      const lastEntry = sortedEntries[sortedEntries.length - 1];
      
      const firstDate = new Date(firstEntry.date);
      const lastDate = new Date(lastEntry.date);
      const daysDiff = (lastDate.getTime() - firstDate.getTime()) / (24 * 60 * 60 * 1000);
      
      const weightDiff = lastEntry.weight - firstEntry.weight;
      const growthRate = daysDiff > 0 ? (weightDiff / daysDiff) : null;
      
      // Check if growth is normal (simplified logic)
      // In a real implementation, this would use proper age-based growth charts
      const isGrowthNormal = growthRate !== null ? growthRate > 0 : null;
      
      return createServiceResponse({
        weightByWeek,
        growthRate,
        isGrowthNormal
      });
    } catch (error) {
      const weightError = this.handleError(error);
      return createServiceResponse(
        {
          weightByWeek: [],
          growthRate: null,
          isGrowthNormal: null
        }, 
        {
          success: false,
          error: {
            code: weightError.code,
            message: weightError.message
          }
        }
      );
    }
  }
}

// Create and export singleton instance
export const weightService = WeightService.getInstance();

// No need to explicitly call initialization here since getInstance() now starts lazy initialization
// and other optimizations will handle the rest as needed