/**
 * File: WeightAnalyticsService.ts
 * Path: src/api/services/analytics
 */

// src/api/services/analytics/WeightAnalyticsService.ts

import { AnalyticsBaseService, AnalyticsError } from './AnalyticsBaseService';
import type { ServiceResponse } from '../common/BaseService';
import type { GrowthMetrics, WeightData } from '@/domain/analytics';
import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
import { createISO8601Date } from '@/domain/shared/DateType';
import { PatientId } from '@/domain/patient';
import { getDaysBetween, createUTCDate } from '@/utils/dates/dateUtils';
import {
  query,
  getDocs,
  getDoc,
  orderBy,
  limit,
} from 'firebase/firestore';
import { auth } from '@/config/firebase';

/**
 * Service for retrieving and analyzing weight/growth data
 */
export class WeightAnalyticsService extends AnalyticsBaseService {
  private static instance: WeightAnalyticsService;

  private constructor() {
    super('WeightAnalyticsService');
  }

  /**
   * Get singleton instance
   */
  static getInstance(): WeightAnalyticsService {
    if (!WeightAnalyticsService.instance) {
      WeightAnalyticsService.instance = new WeightAnalyticsService();
    }
    return WeightAnalyticsService.instance;
  }

  /**
   * Get growth metrics for a specific patient
   */
  public async getPatientGrowthMetrics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<GrowthMetrics>> {
    await this.ensureInitialized();
  
    try {
      this.verifyAuthorization(userId);
      
      const progressRef = this.getProgressCollectionRef(userId, patientId);
      
      // Performance optimization: Only fetch recent entries for analytics
      // For weight data, 100 entries is typically 3-4 months of daily measurements
      const entriesQuery = query(
        progressRef,
        orderBy('date', 'desc'),
        orderBy('time', 'desc'),
        // Limit to prevent loading thousands of documents
        // This significantly improves performance for patients with long history
        limit(100)
      );
      
      const snapshot = await getDocs(entriesQuery);
      
      const entries = snapshot.docs
        .map(doc => {
          const data = doc.data();
          if (data.type !== 'growth') return null;
          
          const entryDate = this.getEntryDateString(data.date);
  
          return {
            id: doc.id,
            type: 'growth',
            patientId: patientId.valueOf(),
            date: createISO8601Date(entryDate),
            time: data.time || '00:00',
            weight: Number(data.weight) || 0,
            weightUnit: data.weightUnit || 'oz',
            isNew: Boolean(data.isNew),
            createdAt: createISO8601Date(this.getEntryDateString(data.createdAt)),
            updatedAt: createISO8601Date(this.getEntryDateString(data.updatedAt))
          } as GrowthEntry;
        })
        .filter((entry): entry is GrowthEntry => entry !== null)
        .sort((a, b) => {
          const dateCompare = b.date.localeCompare(a.date);
          if (dateCompare !== 0) {
            return dateCompare;
          }
          return b.time.localeCompare(a.time);
        });

      const patientRef = this.getPatientDocRef(userId, patientId);
      const patientSnap = await getDoc(patientRef);
      const patientData = patientSnap.exists() ? patientSnap.data()?.profile : null;
      const patientInfo = this.extractPatientInfo(patientData, patientId);

      const metrics: GrowthMetrics = {
        patientInfo,
        weightData: this.calculateWeightData(entries),
        measurementQuality: this.calculateMeasurementQuality(entries)
      };

      return this.createSuccessResponse(metrics);
    } catch (error) {
      const analyticsError = this.handleAnalyticsError(error, 'fetching growth metrics');
      console.error('Error getting growth metrics:', analyticsError);
      return this.createErrorResponse(analyticsError);
    }
  }

  /**
   * Calculate weight data metrics from growth entries
   */
  private calculateWeightData(entries: GrowthEntry[]): WeightData {
    if (!entries?.length) {
      return {
        previousWeights: [],
        lastWeight: null,
        lastWeightDate: null,
        averageChange: 0
      };
    }
  
    const previousWeights = entries.map(entry => ({
      date: entry.date,
      weight: entry.weight
    }));
  
    const changes: number[] = [];
    
    for (let i = 1; i < entries.length; i++) {
      const currentEntry = entries[i];
      const previousEntry = entries[i-1];
      
      try {
        const daysDiff = getDaysBetween(
          createUTCDate(currentEntry.date as string),
          createUTCDate(previousEntry.date as string)
        );
        
        if (daysDiff > 0) {
          const weightDiff = previousEntry.weight - currentEntry.weight;
          const dailyChange = weightDiff / daysDiff;
          changes.push(dailyChange);
        }
      } catch (error) {
        console.warn('Error calculating weight change:', error);
      }
    }
  
    return {
      previousWeights,
      lastWeight: entries[0]?.weight ?? null,
      lastWeightDate: entries.length > 0 ? entries[0].date : null,
      averageChange: changes.length > 0 ? 
        changes.reduce((sum, change) => sum + change, 0) / changes.length : 
        0
    };
  }

  /**
   * Calculate average daily weight gain
   */
  public async getAverageWeightGain(
    userId: string, 
    patientId: PatientId
  ): Promise<ServiceResponse<{
    averageGainPerDay: number;
    ageAppropriate: boolean;
    expectedGain: number;
  }>> {
    await this.ensureInitialized();
    
    try {
      this.verifyAuthorization(userId);
      
      const metricsResponse = await this.getPatientGrowthMetrics(userId, patientId);
      if (!metricsResponse.success || !metricsResponse.data) {
        throw new AnalyticsError('Failed to retrieve growth metrics', 'FETCH_ERROR');
      }
      
      const metrics = metricsResponse.data;
      const ageInDays = metrics.patientInfo.ageInDays;
      const averageGain = metrics.weightData.averageChange || 0;
      
      // Get expected weight gain based on age - simplified version
      let expectedGain = 0.4; // Default for older kittens
      if (ageInDays < 14) {
        expectedGain = 0.5; // Higher expectations for very young kittens
      } else if (ageInDays < 28) {
        expectedGain = 0.45; // Slightly lower as they grow
      }
      
      // Consider appropriate if at least 75% of expected gain
      const ageAppropriate = averageGain >= (expectedGain * 0.75);
      
      return this.createSuccessResponse({
        averageGainPerDay: averageGain,
        ageAppropriate,
        expectedGain
      });
    } catch (error) {
      const analyticsError = this.handleAnalyticsError(error, 'calculating weight gain');
      return this.createErrorResponse(analyticsError);
    }
  }
  
  /**
   * Get growth charts data for trend visualization
   */
  public async getGrowthChartData(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    chartData: Array<{ date: number; weight: number }>;
    idealWeightRange: Array<{ age: number; min: number; max: number }>;
  }>> {
    await this.ensureInitialized();
    
    try {
      this.verifyAuthorization(userId);
      
      const metricsResponse = await this.getPatientGrowthMetrics(userId, patientId);
      if (!metricsResponse.success || !metricsResponse.data) {
        throw new AnalyticsError('Failed to retrieve growth metrics', 'FETCH_ERROR');
      }
      
      const metrics = metricsResponse.data;
      
      // Transform weight data for chart display
      const chartData = metrics.weightData.previousWeights.map(entry => ({
        date: createUTCDate(entry.date.toString()).getTime(),
        weight: entry.weight
      })).sort((a, b) => a.date - b.date);
      
      // Get ideal weight ranges based on age
      const { KITTEN_DEVELOPMENT_STAGES } = await import('@/features/analytics/types/ageWeightDataDays');
      const idealWeightRange = KITTEN_DEVELOPMENT_STAGES
        .filter(stage => stage.weightOz) // Only include stages with weight data
        .map(stage => {
          const age = parseInt(stage.age);
          const [min, max] = stage.weightOz!.split('-').map(Number);
          return { age, min, max };
        });
      
      return this.createSuccessResponse({
        chartData,
        idealWeightRange
      });
    } catch (error) {
      const analyticsError = this.handleAnalyticsError(error, 'fetching growth chart data');
      return this.createErrorResponse(analyticsError);
    }
  }
}

export const weightAnalyticsService = WeightAnalyticsService.getInstance();