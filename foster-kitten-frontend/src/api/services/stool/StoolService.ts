/**
 * File: StoolService.ts
 * Path: src/api/services/stool
 */

// src/api/services/stool/StoolService.ts

import { BaseService } from '@/api/services/common/BaseService';
import { IStoolService } from '@/api/interfaces/IStoolService';
import type { IStoolStorageAdapter } from '@/api/interfaces/storage/IStoolStorageAdapter';
import { FirestoreStoolAdapter } from '@/api/adapters/storage/firestore/FirestoreStoolAdapter';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';
import type { StoolEntryUI } from '@/types/core/progress';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { MapperFactory } from '@/api/factories/MapperFactory';
import { userQuotaService, QuotaError } from '@/api/services/quota/UserQuotaService';
import type { StoolConsistencyScore, StoolColor } from '@/domain/progress/stool/types';
import { createServiceResponse, type ServiceResponse } from '@/types/shared/responses';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';

export class StoolError extends Error {
  code: string;
  timestamp: ISO8601Date;
  context?: Record<string, unknown>;
  originalError?: unknown;

  constructor(
    message: string,
    code: string,
    timestamp: ISO8601Date,
    originalError?: unknown
  ) {
    super(message);
    this.name = 'StoolError';
    this.code = `STOOL_${code}`;
    this.timestamp = timestamp;
    this.originalError = originalError;
  }
}

/**
 * Service for managing stool entries
 * Implements IStoolService interface
 * Handles all business logic related to stool tracking
 */
export class StoolService extends BaseService implements IStoolService {
  private static instance: StoolService;
  private storageAdapter: IStoolStorageAdapter;
  private initializationPromise: Promise<void> | null = null;
  private lazyInitialized = false;
  private lazyInitializationPromise: Promise<void> | null = null;

  private constructor() {
    super('StoolService');
    this.storageAdapter = new FirestoreStoolAdapter();
    // Start lazy initialization in the background
    this.startLazyInitialization();
  }

  static getInstance(): StoolService {
    if (!StoolService.instance) {
      StoolService.instance = new StoolService();
    }
    return StoolService.instance;
  }

  public async healthCheck(): Promise<boolean> {
    try {
      return await this.storageAdapter.checkConnection();
    } catch (error) {
      console.error('Stool service health check failed:', error);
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
        console.log('StoolService lazy initialization completed');
      } catch (error) {
        console.warn('StoolService lazy initialization failed:', error);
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
          console.log('StoolService using completed lazy initialization');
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
          console.log('StoolService waiting for auth (with shorter timeout)');
          await firebaseServiceManager.waitForAuth(3000).catch(err => {
            console.warn('Auth wait timed out, continuing without auth:', err);
          });
        }
        
        // Complete initialization of service components
        await this.initializeService();
        
        this.initialized = true;
        console.log('StoolService initialized successfully');
        return;
      } catch (error) {
        console.error('StoolService initialization failed:', error);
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
  
  protected async initializeService(): Promise<void> {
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
      
      throw new StoolError(
        `Failed to initialize service: ${error instanceof Error ? error.message : String(error)}`,
        'INITIALIZATION_FAILED',
        createISO8601Date(new Date()),
        error
      );
    }
    
    if (!this.initialized) {
      throw new StoolError(
        'Failed to initialize properly',
        'INITIALIZATION_FAILED',
        createISO8601Date(new Date())
      );
    }
  }

  protected handleError(error: unknown): StoolError {
    const timestamp = createISO8601Date(new Date().toISOString());
    if (error instanceof Error) {
      return new StoolError(error.message, error.name, timestamp, error);
    }
    return new StoolError(String(error), 'UNKNOWN_ERROR', timestamp);
  }

  /**
   * Add a new stool entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data Stool entry data
   * @returns The created entry
   */
  public async addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<StoolEntryUI>
  ): Promise<ServiceResponse<StoolEntryUI>> {
    // Don't add entries for example patient to Firebase
    if (isExamplePatient(patientId)) {
      const mockEntry: StoolEntryUI = {
        id: `example-stool-${Date.now()}`,
        patientId,
        date: data.date || createISO8601Date(new Date().toISOString()),
        time: data.time || '12:00',
        type: 'stool',
        consistency: data.consistency || 3,
        color: data.color || 'brown',
        quantity: data.quantity || 'medium',
        ...(data.observations && { observations: data.observations })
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

      // Convert UI entry to domain entry using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('stool');
      const domainEntry = uiMapper.partialToDomain(data) as StoolEntry;
      
      // Ensure it's a stool entry
      if (domainEntry.type !== 'stool') {
        throw new StoolError(
          'Invalid entry type - must be stool',
          'INVALID_TYPE',
          createISO8601Date(new Date().toISOString())
        );
      }
      
      // Save to storage
      const savedEntry = await this.storageAdapter.addEntry(userId, patientId, domainEntry);
      
      // Convert back to UI format using MapperFactory
      const resultUI = uiMapper.toUI(savedEntry) as StoolEntryUI;
      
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
      
      // Create empty stool entry to satisfy type requirements
      const emptyEntry: StoolEntryUI = {
        id: '',
        patientId: '',
        date: '',
        time: '',
        type: 'stool',
        consistency: 3,
        color: 'brown',
        quantity: 'small'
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
      
      const stoolError = this.handleError(error);
      return createServiceResponse(emptyEntry, {
        success: false,
        error: {
          code: stoolError.code,
          message: stoolError.message
        }
      });
    }
  }

  /**
   * Get all stool entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns Array of stool entries
   */
  public async getEntries(
    userId: string,
    patientId: PatientId,
    options?: {
      startDate?: ISO8601Date;
      endDate?: ISO8601Date;
      consistency?: StoolConsistencyScore;
      color?: StoolColor;
    }
  ): Promise<ServiceResponse<StoolEntryUI[]>> {
    try {
      // Check if this is the example patient
      if (isExamplePatient(patientId)) {
        // Return mock stool entries for example patient
        const today = new Date();
        const mockEntries: StoolEntryUI[] = [
          {
            id: 'example-stool-1',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString()),
            time: '14:00',
            type: 'stool',
            consistency: 3,
            color: 'brown',
            quantity: 'medium',
            observations: 'Normal healthy stool'
          },
          {
            id: 'example-stool-2',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString()),
            time: '10:30',
            type: 'stool',
            consistency: 6,
            color: 'yellow',
            quantity: 'small',
            observations: 'Soft consistency, monitoring closely'
          },
          {
            id: 'example-stool-3',
            patientId: patientId.valueOf(),
            date: createISO8601Date(new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString()),
            time: '16:45',
            type: 'stool',
            consistency: 2,
            color: 'brown',
            quantity: 'medium',
            observations: 'Firmer consistency, well-formed'
          }
        ];
        
        // Apply filters if provided
        let filteredEntries = mockEntries;
        if (options?.consistency) {
          filteredEntries = filteredEntries.filter(e => e.consistency === options.consistency);
        }
        if (options?.color) {
          filteredEntries = filteredEntries.filter(e => e.color === options.color);
        }
        
        return createServiceResponse(filteredEntries);
      }
      
      this.ensureInitialized();
    
      let entries: StoolEntry[];
      
      // Apply different filters based on options
      if (options?.consistency) {
        entries = await this.storageAdapter.getEntriesByConsistency(
          userId, 
          patientId, 
          options.consistency
        );
      } else if (options?.color) {
        entries = await this.storageAdapter.getEntriesByColor(
          userId, 
          patientId, 
          options.color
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
  
      // Convert domain entries to UI format using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('stool');
      const entriesUI = entries.map(entry => uiMapper.toUI(entry)) as StoolEntryUI[];
      
      return createServiceResponse(entriesUI);
    } catch (error) {
      const stoolError = this.handleError(error);
      return createServiceResponse([], {
        success: false,
        error: {
          code: stoolError.code,
          message: stoolError.message
        }
      });
    }
  }

  /**
   * Update an existing stool entry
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
    updates: Partial<StoolEntryUI>
  ): Promise<ServiceResponse<void>> {
    try {
      this.ensureInitialized();
    
      // Convert updates to domain format using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('stool');
      const domainUpdates = uiMapper.partialToDomain(updates) as Partial<StoolEntry>;
      
      // Ensure it's a stool entry
      if (domainUpdates.type && domainUpdates.type !== 'stool') {
        throw new StoolError(
          'Invalid entry type - must be stool',
          'INVALID_TYPE',
          createISO8601Date(new Date().toISOString())
        );
      }
      
      // Update in storage
      await this.storageAdapter.updateEntry(userId, patientId, entryId, domainUpdates);
      
      return createServiceResponse(undefined);
    } catch (error) {
      console.error('Error updating stool entry:', error);
      const stoolError = this.handleError(error);
      return createServiceResponse(undefined, {
        success: false,
        error: {
          code: stoolError.code,
          message: stoolError.message
        }
      });
    }
  }

  /**
   * Delete a stool entry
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
      const stoolError = this.handleError(error);
      return createServiceResponse(undefined, {
        success: false,
        error: {
          code: stoolError.code,
          message: stoolError.message
        }
      });
    }
  }

  /**
   * Subscribe to stool entries for real-time updates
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
    callback: (entries: StoolEntryUI[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    this.ensureInitialized();
    
    // Get UI mapper for conversion
    const uiMapper = MapperFactory.getUIMapper('stool');
    
    return this.storageAdapter.subscribeToEntries(
      userId,
      patientId,
      // Convert domain entries to UI format before calling callback
      (entries: StoolEntry[]) => {
        const entriesUI = entries.map(entry => uiMapper.toUI(entry)) as StoolEntryUI[];
        callback(entriesUI);
      },
      (error) => onError?.(this.handleError(error))
    );
  }

  /**
   * Get the latest stool entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Latest stool entry or null
   */
  public async getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<StoolEntryUI | null>> {
    try {
      this.ensureInitialized();

      const latestEntry = await this.storageAdapter.getLatestEntry(userId, patientId);
      
      if (!latestEntry) {
        return createServiceResponse(null);
      }
      
      // Convert to UI format using MapperFactory
      const uiMapper = MapperFactory.getUIMapper('stool');
      const entryUI = uiMapper.toUI(latestEntry) as StoolEntryUI;
      
      return createServiceResponse(entryUI);
    } catch (error) {
      const stoolError = this.handleError(error);
      return createServiceResponse(null, {
        success: false,
        error: {
          code: stoolError.code,
          message: stoolError.message
        }
      });
    }
  }

  /**
   * Get stool health statistics
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Stool statistics
   */
  public async getStoolStatistics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    count: number;
    consistencyDistribution: Record<StoolConsistencyScore, number>;
    colorDistribution: Record<StoolColor, number>;
    latest: StoolEntryUI | null;
    healthStatus: 'normal' | 'concern' | 'warning' | 'unknown';
  }>> {
    try {
      this.ensureInitialized();

      const stats = await this.storageAdapter.getStoolStatistics(userId, patientId);
      
      // Use MapperFactory to convert the latest entry if it exists
      const uiMapper = MapperFactory.getUIMapper('stool');
      const latestUI = stats.latest ? uiMapper.toUI(stats.latest) as StoolEntryUI : null;
      
      // Simple logic for overall health assessment (would be more sophisticated in reality)
      let healthStatus: 'normal' | 'concern' | 'warning' | 'unknown' = 'unknown';
      
      if (stats.count === 0) {
        healthStatus = 'unknown';
      } else {
        // Consider healthy consistency scores (scores 2, 3, 4 are typically healthy)
        const healthyConsistencies = [2, 3, 4];
        const totalHealthyEntries = healthyConsistencies.reduce(
          (sum, score) => sum + (stats.consistencyDistribution[score as StoolConsistencyScore] || 0), 
          0
        );
        
        const healthyRatio = totalHealthyEntries / stats.count;
        
        // Assess based on ratio of healthy entries
        if (healthyRatio >= 0.8) {
          healthStatus = 'normal';
        } else if (healthyRatio >= 0.5) {
          healthStatus = 'concern';
        } else {
          healthStatus = 'warning';
        }
      }
      
      return createServiceResponse({
        count: stats.count,
        consistencyDistribution: stats.consistencyDistribution,
        colorDistribution: stats.colorDistribution,
        latest: latestUI,
        healthStatus
      });
    } catch (error) {
      const stoolError = this.handleError(error);
      return createServiceResponse(
        {
          count: 0,
          consistencyDistribution: {} as Record<StoolConsistencyScore, number>,
          colorDistribution: {} as Record<StoolColor, number>,
          latest: null,
          healthStatus: 'unknown'
        }, 
        {
          success: false,
          error: {
            code: stoolError.code,
            message: stoolError.message
          }
        }
      );
    }
  }

  /**
   * Analyze stool health patterns over time
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Stool pattern analysis
   */
  public async analyzeStoolPatterns(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    frequencyByWeek: { week: string; count: number }[];
    consistencyTrend: { date: string; consistency: number }[];
    abnormalColors: { date: string; color: StoolColor }[];
    healthConcerns: string[];
  }>> {
    try {
      this.ensureInitialized();

      // Get all entries for analysis
      const entries = await this.storageAdapter.getEntries(userId, patientId);
      
      if (entries.length === 0) {
        return createServiceResponse({
          frequencyByWeek: [],
          consistencyTrend: [],
          abnormalColors: [],
          healthConcerns: []
        });
      }

      // Group by week for frequency analysis
      const weekMap = new Map<string, number>();
      
      for (const entry of entries) {
        const date = new Date(entry.date);
        const year = date.getFullYear();
        const weekNumber = Math.floor((date.getTime() - new Date(year, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1;
        const weekKey = `${year}-W${weekNumber}`;
        
        weekMap.set(weekKey, (weekMap.get(weekKey) || 0) + 1);
      }
      
      const frequencyByWeek = Array.from(weekMap.entries())
        .map(([week, count]) => ({ week, count }))
        .sort((a, b) => a.week.localeCompare(b.week));
      
      // Create consistency trend (last 10 entries)
      const sortedByDate = [...entries].sort((a, b) => a.date.localeCompare(b.date));
      const consistencyTrend = sortedByDate.slice(-10).map(entry => ({
        date: entry.date,
        consistency: entry.consistency
      }));
      
      // Find abnormal colors (not brown)
      const normalColors = ['brown'];
      const abnormalColors = entries
        .filter(entry => !normalColors.includes(entry.color))
        .map(entry => ({
          date: entry.date,
          color: entry.color
        }));
      
      // Identify health concerns
      const healthConcerns: string[] = [];
      
      // Check for excessive diarrhea (consistency 7)
      const diarrheaCount = entries.filter(e => e.consistency === 7).length;
      if (diarrheaCount >= 3) {
        healthConcerns.push('Multiple instances of diarrhea detected');
      }
      
      // Check for bloody stool
      if (entries.some(e => e.color === 'bloody_red')) {
        healthConcerns.push('Blood in stool detected');
      }
      
      // Check for constipation pattern (consistency 1-2)
      const constipationCount = entries.filter(e => e.consistency <= 2).length;
      if (constipationCount >= 3) {
        healthConcerns.push('Possible constipation pattern detected');
      }
      
      return createServiceResponse({
        frequencyByWeek,
        consistencyTrend,
        abnormalColors,
        healthConcerns
      });
    } catch (error) {
      const stoolError = this.handleError(error);
      return createServiceResponse(
        {
          frequencyByWeek: [],
          consistencyTrend: [],
          abnormalColors: [],
          healthConcerns: []
        },
        {
          success: false,
          error: {
            code: stoolError.code,
            message: stoolError.message
          }
        }
      );
    }
  }
}

// Create and export singleton instance
export const stoolService = StoolService.getInstance();

// No need to explicitly call initialization here since getInstance() now starts lazy initialization
// and other optimizations will handle the rest as needed