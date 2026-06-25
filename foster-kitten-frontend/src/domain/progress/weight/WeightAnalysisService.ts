/**
 * File: WeightAnalysisService.ts
 * Path: src/domain/progress/weight
 */

// src/api/core/domain/progress/WeightAnalysisService.ts

import { GrowthEntryUI, ProgressEntryUI } from '@/types/core/progress';
import { createUTCDate } from '@/utils/dates/dateUtils';
import { PROGRESS_CONSTANTS } from '@/features/progress/constants';

/**
 * Service to handle weight calculations and analysis within the progress feature.
 * This keeps weight-related logic encapsulated within the feature rather than
 * depending on external services like analytics.
 */
class WeightAnalysisService {
  /**
   * Calculate percentage change between current weight and previous weight
   */
  calculateWeightChange(currentWeight: number, previousWeight: number): number {
    if (!previousWeight || previousWeight === 0) return 0;
    return ((currentWeight - previousWeight) / previousWeight) * 100;
  }

  /**
   * Find the chronologically previous entry for a given growth entry
   */
  findPreviousEntry(currentEntry: GrowthEntryUI, allEntries: ProgressEntryUI[]): GrowthEntryUI | null {
    if (!currentEntry || !Array.isArray(allEntries) || allEntries.length === 0) return null;
    
    const currentDate = createUTCDate(`${currentEntry.date}T${currentEntry.time || '00:00'}`);
    const currentTimestamp = currentDate.getTime();
    
    // Filter valid growth entries
    const growthEntries = allEntries.filter((e): e is GrowthEntryUI => 
      e.type === 'growth' && 
      e.id !== currentEntry.id &&
      e.weight !== undefined && 
      e.weight !== null &&
      typeof e.weight === 'number' &&
      e.weight > 0
    );
    
    if (growthEntries.length === 0) return null;
    
    // Sort by date (newest first)
    const sortedEntries = [...growthEntries].sort((a, b) => {
      const dateA = createUTCDate(`${a.date}T${a.time || '00:00'}`);
      const dateB = createUTCDate(`${b.date}T${b.time || '00:00'}`);
      return dateB.getTime() - dateA.getTime();
    });
    
    // Find the first entry older than the current one
    return sortedEntries.find(entry => {
      const entryDate = createUTCDate(`${entry.date}T${entry.time || '00:00'}`);
      return entryDate.getTime() < currentTimestamp;
    }) || null;
  }

  /**
   * Determine weight status based on comparison with previous entry
   */
  getWeightStatus(
    entry: GrowthEntryUI, 
    allEntries: ProgressEntryUI[]
  ): 'increase' | 'decrease' | 'same' | 'earliest' | 'editing' {
    // Validation checks
    if (!entry.weight || typeof entry.weight !== 'number' || entry.weight <= 0) {
      return 'editing';
    }

    const previousEntry = this.findPreviousEntry(entry, allEntries);
    if (!previousEntry || !previousEntry.weight) {
      return 'earliest';
    }

    const percentChange = this.calculateWeightChange(entry.weight, previousEntry.weight);
    
    if (Math.abs(percentChange) < PROGRESS_CONSTANTS.WEIGHT_CHANGE_THRESHOLDS.SIGNIFICANT_CHANGE_PERCENT) {
      return 'same';
    }
    
    return percentChange > 0 ? 'increase' : 'decrease';
  }

  /**
   * Get complete analysis data for a weight entry
   */
  analyzeWeightEntry(entry: GrowthEntryUI, allEntries: ProgressEntryUI[]): {
    status: 'increase' | 'decrease' | 'same' | 'earliest' | 'editing',
    percentChange: number | null,
    previousWeight: number | null,
    previousEntry: GrowthEntryUI | null
  } {
    if (!entry.weight || typeof entry.weight !== 'number' || entry.weight <= 0) {
      return { 
        status: 'editing', 
        percentChange: null, 
        previousWeight: null, 
        previousEntry: null 
      };
    }
    
    const previousEntry = this.findPreviousEntry(entry, allEntries);
    
    if (!previousEntry || !previousEntry.weight) {
      return { 
        status: 'earliest', 
        percentChange: null, 
        previousWeight: null, 
        previousEntry: null 
      };
    }
    
    const percentChange = this.calculateWeightChange(entry.weight, previousEntry.weight);
    
    let status: 'increase' | 'decrease' | 'same' | 'earliest' | 'editing' = 'same';
    if (Math.abs(percentChange) < PROGRESS_CONSTANTS.WEIGHT_CHANGE_THRESHOLDS.SIGNIFICANT_CHANGE_PERCENT) {
      status = 'same';
    } else {
      status = percentChange > 0 ? 'increase' : 'decrease';
    }
    
    return { 
      status, 
      percentChange, 
      previousWeight: previousEntry.weight,
      previousEntry
    };
  }

  /**
   * Get color configurations based on weight status
   */
  getStatusStyleConfig(status: 'increase' | 'decrease' | 'same' | 'earliest' | 'editing'): {
    bgColor: string;
    textColor: string;
  } {
    // Map status to CSS variables for consistent theming
    const styleConfig = {
      editing: { bgColor: 'bg-gray-100', textColor: 'text-gray-700' },
      earliest: { bgColor: 'bg-gray-100', textColor: 'text-gray-700' },
      same: { bgColor: 'bg-yellow-100', textColor: 'text-yellow-700' },
      increase: { bgColor: 'bg-emerald-100', textColor: 'text-emerald-700' },
      decrease: { bgColor: 'bg-orange-100', textColor: 'text-orange-700' }
    };
    
    return styleConfig[status];
  }
}

// Create a singleton instance
export const weightAnalysisService = new WeightAnalysisService();