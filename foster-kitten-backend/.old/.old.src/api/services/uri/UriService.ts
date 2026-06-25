/**
 * File: UriService.ts
 * Path: src/api/services/uri
 */

// src/api/services/uri/UriService.ts

import { BaseService, ServiceOperationError } from '@/api/services/common/BaseService';
import type { IUriStorageAdapter } from '@/api/interfaces/storage/IUriStorageAdapter';
import { firestoreUriAdapter } from '@/api/adapters/storage/firestore/FirestoreUriAdapter';
import type { UriEntry } from '@/domain/progress/uri/entry';
import type { UriEntryUI, UriSymptomAssessmentUI } from '@/types/core/progress';
import { uriUIMapper } from '@/features/progress/utils/uri/UriUIMapper';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { userQuotaService, QuotaError } from '@/api/services/quota/UserQuotaService';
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
 * Handles all business logic related to URI symptom tracking
 */
export class UriService extends BaseService {
  private static instance: UriService;
  private storageAdapter: IUriStorageAdapter;

  private constructor() {
    super('UriService');
    this.storageAdapter = firestoreUriAdapter;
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

  protected override async initializeService(): Promise<void> {
    try {
      await this.storageAdapter.initialize();
      this.initialized = true;
    } catch (error) {
      throw this.handleError(error);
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
   * @returns The created entry
   * @throws UriError if the operation fails
   * @throws QuotaError if the user has reached their quota limit
   */
  public async addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<UriEntryUI>
  ): Promise<UriEntryUI> {
    // Attempt initialization if not already initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        throw new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        );
      }
    }

    try {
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
      
      // Use the mapper to convert UI model to domain model
      const domainEntry = uriUIMapper.partialToDomain(uiEntryWithCalculated);
      
      // Save to storage
      const savedEntry = await this.storageAdapter.addEntry(userId, patientId, domainEntry);
      
      // Convert back to UI model using the mapper
      return uriUIMapper.toUI(savedEntry);
    } catch (error) {
      // If there was an error and it's not a QuotaError, decrement the count
      if (!(error instanceof QuotaError)) {
        try {
          await userQuotaService.decrementEntryCount(userId);
        } catch (quotaError) {
          console.error('Error decrementing quota after failed entry:', quotaError);
        }
      }
      
      if (error instanceof QuotaError) {
        throw error;
      }
      
      throw this.handleError(error);
    }
  }

  /**
   * Get all URI entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns Array of URI entries
   * @throws UriError if the operation fails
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
  ): Promise<UriEntryUI[]> {
    // Attempt initialization if not already initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        throw new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        );
      }
    }
  
    try {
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
  
      // Convert domain entries to UI format using the mapper
      return uriUIMapper.arrayToUI(entries);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update an existing URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @param updates Update data
   * @throws UriError if the operation fails
   */
  public async updateEntry(
    userId: string,
    patientId: PatientId,
    entryId: string,
    updates: Partial<UriEntryUI>
  ): Promise<void> {
    // Attempt initialization if not already initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        throw new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        );
      }
    }
  
    try {
      // Ensure it's a URI entry
      if (updates.type && updates.type !== 'uri') {
        throw new UriError(
          'Invalid entry type - must be uri',
          'INVALID_TYPE'
        );
      }
      
      // Convert UI updates to domain updates using the mapper
      const domainUpdates = uriUIMapper.partialToDomain(updates);
      
      // If symptoms are being updated, recalculate highest score and care recommendation
      if (updates.symptoms) {
        domainUpdates.highestScore = calculateHighestScore(updates.symptoms);
        domainUpdates.careRecommendation = determineCareRecommendation(domainUpdates.highestScore);
      }
      
      // Update in storage
      await this.storageAdapter.updateEntry(userId, patientId, entryId, domainUpdates);
    } catch (error) {
      console.error('Error updating URI entry:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Delete a URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @throws UriError if the operation fails
   */
  public async deleteEntry(
    userId: string,
    patientId: PatientId,
    entryId: string
  ): Promise<void> {
    // Attempt initialization if not already initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        throw new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        );
      }
    }

    try {
      // Delete from storage
      await this.storageAdapter.deleteEntry(userId, patientId, entryId);
      
      // Decrement the user's entry count
      try {
        await userQuotaService.decrementEntryCount(userId);
      } catch (error) {
        // Log but don't fail if quota update fails
        console.error('Error decrementing quota after entry deletion:', error);
      }
    } catch (error) {
      throw this.handleError(error);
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
    // Ensure initialized (but we can't await in this method)
    if (!this.initialized) {
      this.initialize().catch(error => {
        if (onError) onError(new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        ));
      });
    }
    
    return this.storageAdapter.subscribeToEntries(
      userId,
      patientId,
      // Convert domain entries to UI format using the mapper before calling callback
      (entries: UriEntry[]) => callback(uriUIMapper.arrayToUI(entries)),
      (error) => onError?.(this.handleError(error))
    );
  }

  /**
   * Get the latest URI entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Latest URI entry or null
   * @throws UriError if the operation fails
   */
  public async getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<UriEntryUI | null> {
    // Attempt initialization if not already initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        throw new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        );
      }
    }

    try {
      const latestEntry = await this.storageAdapter.getLatestEntry(userId, patientId);
      
      if (!latestEntry) {
        return null;
      }
      
      // Convert to UI format using the mapper
      return uriUIMapper.toUI(latestEntry);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get URI statistics for analytics
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns URI statistics
   * @throws UriError if the operation fails
   */
  public async getUriStatistics(
    userId: string,
    patientId: PatientId
  ): Promise<UriStatistics> {
    // Attempt initialization if not already initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        throw new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        );
      }
    }

    try {
      return await this.storageAdapter.getUriStatistics(userId, patientId);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Analyze URI symptom trends over time
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns URI trend analysis
   * @throws UriError if the operation fails
   */
  public async analyzeUriTrends(
    userId: string,
    patientId: PatientId
  ): Promise<{
    symptomProgression: Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>;
    overallSeverityTrend: {date: string; score: UriSeverityScore}[];
    mostCommonSymptoms: {symptomType: UriSymptomType; count: number}[];
    mostSevereSymptoms: {symptomType: UriSymptomType; maxScore: UriSeverityScore}[];
  }> {
    // Attempt initialization if not already initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        throw new UriError(
          `Failed to initialize UriService: ${error instanceof Error ? error.message : String(error)}`,
          'INITIALIZATION_FAILED',
          error
        );
      }
    }

    try {
      // Get all entries for analysis
      const entries = await this.storageAdapter.getEntries(userId, patientId);
      
      if (entries.length === 0) {
        return {
          symptomProgression: {} as Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>,
          overallSeverityTrend: [],
          mostCommonSymptoms: [],
          mostSevereSymptoms: []
        };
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
      
      return {
        symptomProgression,
        overallSeverityTrend,
        mostCommonSymptoms,
        mostSevereSymptoms
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

// Create and export singleton instance
export const uriService = UriService.getInstance();

// Initialize the service in the background
(async () => {
  try {
    await uriService.initialize();
  } catch (error) {
    console.error('Failed to initialize UriService:', error);
  }
})();