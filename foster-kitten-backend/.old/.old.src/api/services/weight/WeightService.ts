/**
 * File: WeightService.ts
 * Path: src/api/services/weight
 */

// src/api/services/weight/WeightService.ts

import { BaseService } from '@/api/services/common/BaseService';
import type { IWeightStorageAdapter } from '@/api/interfaces/storage/IWeightStorageAdapter';
import { FirestoreWeightAdapter } from '@/api/adapters/storage/firestore/FirestoreWeightAdapter';
import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
import type { GrowthEntryUI } from '@/types/core/progress';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { mapUIToDomain, mapDomainToUI } from '@/features/progress/utils/weight/weightMappers';
import { userQuotaService, QuotaError } from '@/api/services/quota/UserQuotaService';
import { weightAnalysisService } from '@/domain/progress/weight/WeightAnalysisService';

export class WeightError extends Error {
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
    this.name = 'WeightError';
    this.code = `WEIGHT_${code}`;
    this.timestamp = timestamp;
    this.originalError = originalError;
  }
}

/**
 * Service for managing weight/growth entries
 * Handles all business logic related to weight tracking
 */
export class WeightService extends BaseService {
  private static instance: WeightService;
  private storageAdapter: IWeightStorageAdapter;

  private constructor() {
    super('WeightService');
    this.storageAdapter = new FirestoreWeightAdapter();
  }

  static getInstance(): WeightService {
    if (!WeightService.instance) {
      WeightService.instance = new WeightService();
    }
    return WeightService.instance;
  }

  public async healthCheck(): Promise<boolean> {
    try {
      return await this.storageAdapter.checkConnection();
    } catch (error) {
      console.error('Weight service health check failed:', error);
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

  protected handleError(error: unknown): WeightError {
    const timestamp = createISO8601Date(new Date().toISOString());
    if (error instanceof Error) {
      return new WeightError(error.message, error.name, timestamp, error);
    }
    return new WeightError(String(error), 'UNKNOWN_ERROR', timestamp);
  }

  /**
   * Add a new weight entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data Weight entry data
   * @returns The created entry
   */
  public async addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<GrowthEntryUI>
  ): Promise<GrowthEntryUI> {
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
      const domainEntry = mapUIToDomain(data) as GrowthEntry;
      
      // Ensure it's a growth entry
      if (domainEntry.type !== 'growth') {
        throw new WeightError(
          'Invalid entry type - must be growth',
          'INVALID_TYPE',
          createISO8601Date(new Date().toISOString())
        );
      }
      
      // Save to storage
      const savedEntry = await this.storageAdapter.addEntry(userId, patientId, domainEntry);
      
      // Convert back to UI format for return
      return mapDomainToUI(savedEntry) as GrowthEntryUI;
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
  ): Promise<GrowthEntryUI[]> {
    this.ensureInitialized();
  
    try {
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
  
      // Convert domain entries to UI format
      return entries.map(entry => mapDomainToUI(entry)) as GrowthEntryUI[];
    } catch (error) {
      throw this.handleError(error);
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
  ): Promise<void> {
    this.ensureInitialized();
  
    try {
      // Convert updates to domain format
      const domainUpdates = mapUIToDomain(updates) as Partial<GrowthEntry>;
      
      // Ensure it's a growth entry
      if (domainUpdates.type && domainUpdates.type !== 'growth') {
        throw new WeightError(
          'Invalid entry type - must be growth',
          'INVALID_TYPE',
          createISO8601Date(new Date().toISOString())
        );
      }
      
      // Update in storage
      await this.storageAdapter.updateEntry(userId, patientId, entryId, domainUpdates);
    } catch (error) {
      console.error('Error updating weight entry:', error);
      throw this.handleError(error);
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
   * Subscribe to weight entries for real-time updates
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
    this.ensureInitialized();
    
    return this.storageAdapter.subscribeToEntries(
      userId,
      patientId,
      // Convert domain entries to UI format before calling callback
      (entries: GrowthEntry[]) => callback(entries.map(entry => mapDomainToUI(entry)) as GrowthEntryUI[]),
      (error) => onError?.(this.handleError(error))
    );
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
  ): Promise<GrowthEntryUI | null> {
    this.ensureInitialized();

    try {
      const latestEntry = await this.storageAdapter.getLatestEntry(userId, patientId);
      
      if (!latestEntry) {
        return null;
      }
      
      return mapDomainToUI(latestEntry) as GrowthEntryUI;
    } catch (error) {
      throw this.handleError(error);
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
  ): Promise<{
    count: number;
    earliest: GrowthEntryUI | null;
    latest: GrowthEntryUI | null;
    averageGain: number | null;
  }> {
    this.ensureInitialized();

    try {
      const stats = await this.storageAdapter.getWeightStatistics(userId, patientId);
      
      return {
        count: stats.count,
        earliest: stats.earliest ? mapDomainToUI(stats.earliest) as GrowthEntryUI : null,
        latest: stats.latest ? mapDomainToUI(stats.latest) as GrowthEntryUI : null,
        averageGain: stats.averageGain
      };
    } catch (error) {
      throw this.handleError(error);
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
  ): Promise<{
    weightByWeek: { week: string; averageWeight: number }[];
    growthRate: number | null;
    isGrowthNormal: boolean | null;
  }> {
    this.ensureInitialized();

    try {
      // Get all entries for analysis
      const entries = await this.storageAdapter.getEntries(userId, patientId);
      
      if (entries.length < 2) {
        return {
          weightByWeek: [],
          growthRate: null,
          isGrowthNormal: null
        };
      }

      // Convert to UI entries for analysis service
      const uiEntries = entries.map(entry => mapDomainToUI(entry)) as GrowthEntryUI[];
      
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
      
      return {
        weightByWeek,
        growthRate,
        isGrowthNormal
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

// Create and export singleton instance
export const weightService = WeightService.getInstance();

// Initialize the service in the background
(async () => {
  try {
    await weightService.initialize();
  } catch (error) {
    console.error('Failed to initialize WeightService:', error);
  }
})();