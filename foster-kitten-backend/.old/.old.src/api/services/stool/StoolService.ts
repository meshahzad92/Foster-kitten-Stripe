/**
 * File: StoolService.ts
 * Path: src/api/services/stool
 */

// src/api/services/stool/StoolService.ts

import { BaseService } from '@/api/services/common/BaseService';
import type { IStoolStorageAdapter } from '@/api/interfaces/storage/IStoolStorageAdapter';
import { FirestoreStoolAdapter } from '@/api/adapters/storage/firestore/FirestoreStoolAdapter';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';
import type { StoolEntryUI } from '@/types/core/progress';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { mapUIToDomain, mapDomainToUI } from '@/features/progress/utils/stool/stoolMappers';
import { userQuotaService, QuotaError } from '@/api/services/quota/UserQuotaService';
import type { StoolConsistencyScore, StoolColor } from '@/domain/progress/stool/types';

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
 * Handles all business logic related to stool tracking
 */
export class StoolService extends BaseService {
  private static instance: StoolService;
  private storageAdapter: IStoolStorageAdapter;

  private constructor() {
    super('StoolService');
    this.storageAdapter = new FirestoreStoolAdapter();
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

  protected async initializeService(): Promise<void> {
    try {
      await this.storageAdapter.initialize();
      this.initialized = true;
    } catch (error) {
      throw this.handleError(error);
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
  ): Promise<StoolEntryUI> {
    this.ensureInitialized();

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

      // Convert UI entry to domain entry
      const domainEntry = mapUIToDomain(data) as StoolEntry;
      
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
      
      // Convert back to UI format for return
      return mapDomainToUI(savedEntry) as StoolEntryUI;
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
  ): Promise<StoolEntryUI[]> {
    this.ensureInitialized();
  
    try {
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
  
      // Convert domain entries to UI format
      return entries.map(entry => mapDomainToUI(entry)) as StoolEntryUI[];
    } catch (error) {
      throw this.handleError(error);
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
  ): Promise<void> {
    this.ensureInitialized();
  
    try {
      // Convert updates to domain format
      const domainUpdates = mapUIToDomain(updates) as Partial<StoolEntry>;
      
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
    } catch (error) {
      console.error('Error updating stool entry:', error);
      throw this.handleError(error);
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
  ): Promise<void> {
    this.ensureInitialized();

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
    
    return this.storageAdapter.subscribeToEntries(
      userId,
      patientId,
      // Convert domain entries to UI format before calling callback
      (entries: StoolEntry[]) => callback(entries.map(entry => mapDomainToUI(entry)) as StoolEntryUI[]),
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
  ): Promise<StoolEntryUI | null> {
    this.ensureInitialized();

    try {
      const latestEntry = await this.storageAdapter.getLatestEntry(userId, patientId);
      
      if (!latestEntry) {
        return null;
      }
      
      return mapDomainToUI(latestEntry) as StoolEntryUI;
    } catch (error) {
      throw this.handleError(error);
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
  ): Promise<{
    count: number;
    consistencyDistribution: Record<StoolConsistencyScore, number>;
    colorDistribution: Record<StoolColor, number>;
    latest: StoolEntryUI | null;
    healthStatus: 'normal' | 'concern' | 'warning' | 'unknown';
  }> {
    this.ensureInitialized();

    try {
      const stats = await this.storageAdapter.getStoolStatistics(userId, patientId);
      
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
      
      return {
        count: stats.count,
        consistencyDistribution: stats.consistencyDistribution,
        colorDistribution: stats.colorDistribution,
        latest: stats.latest ? mapDomainToUI(stats.latest) as StoolEntryUI : null,
        healthStatus
      };
    } catch (error) {
      throw this.handleError(error);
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
  ): Promise<{
    frequencyByWeek: { week: string; count: number }[];
    consistencyTrend: { date: string; consistency: number }[];
    abnormalColors: { date: string; color: StoolColor }[];
    healthConcerns: string[];
  }> {
    this.ensureInitialized();

    try {
      // Get all entries for analysis
      const entries = await this.storageAdapter.getEntries(userId, patientId);
      
      if (entries.length === 0) {
        return {
          frequencyByWeek: [],
          consistencyTrend: [],
          abnormalColors: [],
          healthConcerns: []
        };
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
      
      return {
        frequencyByWeek,
        consistencyTrend,
        abnormalColors,
        healthConcerns
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

// Create and export singleton instance
export const stoolService = StoolService.getInstance();

// Initialize the service in the background
(async () => {
  try {
    await stoolService.initialize();
  } catch (error) {
    console.error('Failed to initialize StoolService:', error);
  }
})();