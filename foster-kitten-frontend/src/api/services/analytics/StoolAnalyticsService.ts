/**
 * File: StoolAnalyticsService.ts
 * Path: src/api/services/analytics
 */

// src/api/services/analytics/StoolAnalyticsService.ts

import { AnalyticsBaseService, AnalyticsError } from './AnalyticsBaseService';
import type { ServiceResponse } from '../common/BaseService';
import type { StoolMetrics } from '@/domain/analytics';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';
import type { StoolColor, StoolConsistencyScore } from '@/domain/progress/stool/types';
import { createISO8601Date } from '@/domain/shared/DateType';
import { PatientId } from '@/domain/patient';
import {
  query,
  getDocs,
  orderBy,
  limit,
} from 'firebase/firestore';
import { STOOL_COLORS, STOOL_CONSISTENCY } from '@/domain/progress/stool/constants';

/**
 * Service for retrieving and analyzing stool data
 */
export class StoolAnalyticsService extends AnalyticsBaseService {
  private static instance: StoolAnalyticsService;

  private constructor() {
    super('StoolAnalyticsService');
  }

  /**
   * Get singleton instance
   */
  static getInstance(): StoolAnalyticsService {
    if (!StoolAnalyticsService.instance) {
      StoolAnalyticsService.instance = new StoolAnalyticsService();
    }
    return StoolAnalyticsService.instance;
  }

  /**
   * Get stool metrics for a specific patient
   */
  public async getPatientStoolMetrics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<StoolMetrics>> {
    await this.ensureInitialized();
  
    try {
      this.verifyAuthorization(userId);
      
      const progressRef = this.getProgressCollectionRef(userId, patientId);
      
      // Performance optimization: Only fetch recent entries for analytics
      // For stool data, 100 entries is typically 2-3 months of tracking
      const entriesQuery = query(
        progressRef,
        orderBy('date', 'desc'),
        orderBy('time', 'desc'),
        // Limit to prevent loading thousands of documents
        limit(100)
      );
      
      const snapshot = await getDocs(entriesQuery);
      
      const entries = snapshot.docs
        .map(doc => {
          const data = doc.data();
          if (data.type !== 'stool') return null;
  
          const entryDate = this.getEntryDateString(data.date);
  
          return {
            id: doc.id,
            type: 'stool',
            patientId: patientId.valueOf(),
            date: createISO8601Date(entryDate),
            time: data.time || '00:00',
            color: data.color || 'brown',
            consistency: Number(data.consistency) || 1,
            quantity: data.quantity || 'small',
            observations: data.observations || '',
            isNew: Boolean(data.isNew),
            createdAt: createISO8601Date(this.getEntryDateString(data.createdAt)),
            updatedAt: createISO8601Date(this.getEntryDateString(data.updatedAt))
          } as StoolEntry;
        })
        .filter((entry): entry is StoolEntry => entry !== null)
        .sort((a, b) => {
          const dateCompare = b.date.localeCompare(a.date);
          if (dateCompare !== 0) {
            return dateCompare;
          }
          return b.time.localeCompare(a.time);
        });

      const metrics: StoolMetrics = {
        entries,
        lastEntry: entries.length > 0 ? entries[0] : null,
        measurementQuality: this.calculateMeasurementQuality(entries)
      };

      return this.createSuccessResponse(metrics);
    } catch (error) {
      const analyticsError = this.handleAnalyticsError(error, 'fetching stool metrics');
      console.error('Error getting stool metrics:', analyticsError);
      return this.createErrorResponse(analyticsError);
    }
  }

  /**
   * Get stool health analysis based on color and consistency patterns
   */
  public async getStoolHealthAnalysis(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    isHealthy: boolean;
    consistencyDistribution: Record<StoolConsistencyScore, number>;
    colorDistribution: Record<StoolColor, number>;
    concerns: Array<{
      type: 'color' | 'consistency';
      message: string;
      severity: 'low' | 'medium' | 'high';
    }>;
  }>> {
    await this.ensureInitialized();
  
    try {
      this.verifyAuthorization(userId);
      
      const metricsResponse = await this.getPatientStoolMetrics(userId, patientId);
      if (!metricsResponse.success || !metricsResponse.data) {
        throw new AnalyticsError('Failed to retrieve stool metrics', 'FETCH_ERROR');
      }
      
      const metrics = metricsResponse.data;
      const entries = metrics.entries;
      
      if (entries.length === 0) {
        return this.createSuccessResponse({
          isHealthy: true,
          consistencyDistribution: {} as Record<StoolConsistencyScore, number>,
          colorDistribution: {} as Record<StoolColor, number>,
          concerns: []
        });
      }
      
      // Calculate distributions
      const consistencyDistribution: Record<StoolConsistencyScore, number> = {} as any;
      const colorDistribution: Record<StoolColor, number> = {} as any;
      
      entries.forEach(entry => {
        // Initialize if not exists
        if (!consistencyDistribution[entry.consistency]) {
          consistencyDistribution[entry.consistency] = 0;
        }
        if (!colorDistribution[entry.color]) {
          colorDistribution[entry.color] = 0;
        }
        
        // Increment counts
        consistencyDistribution[entry.consistency]++;
        colorDistribution[entry.color]++;
      });
      
      // Identify health concerns
      const concerns: Array<{
        type: 'color' | 'consistency';
        message: string;
        severity: 'low' | 'medium' | 'high';
      }> = [];
      
      // Check for consistency issues
      const healthyConsistencies: StoolConsistencyScore[] = [3, 4];
      const hasConsistencyIssues = entries
        .filter(e => !healthyConsistencies.includes(e.consistency))
        .length > Math.floor(entries.length * 0.3); // More than 30% unhealthy
      
      if (hasConsistencyIssues) {
        const tooFirm = entries.filter(e => e.consistency < 3).length > Math.floor(entries.length * 0.3);
        const tooLoose = entries.filter(e => e.consistency > 4).length > Math.floor(entries.length * 0.3);
        
        if (tooFirm) {
          concerns.push({
            type: 'consistency',
            message: 'Stool is frequently too firm, which may indicate dehydration',
            severity: 'medium'
          });
        }
        
        if (tooLoose) {
          concerns.push({
            type: 'consistency',
            message: 'Stool is frequently too loose, which may indicate digestive issues',
            severity: 'high'
          });
        }
      }
      
      // Check for color issues
      const healthyColors: StoolColor[] = ['brown', 'yellow'];
      const hasColorIssues = entries
        .filter(e => !healthyColors.includes(e.color))
        .length > Math.floor(entries.length * 0.2); // More than 20% unhealthy
      
      if (hasColorIssues) {
        // Find the most common unhealthy color
        const unhealthyColorCounts = Object.entries(colorDistribution)
          .filter(([color]) => !healthyColors.includes(color as StoolColor))
          .sort((a, b) => b[1] - a[1]);
        
        if (unhealthyColorCounts.length > 0) {
          const [mostCommonColor, count] = unhealthyColorCounts[0];
          const colorInfo = STOOL_COLORS[mostCommonColor as StoolColor];
          
          concerns.push({
            type: 'color',
            message: `Frequent ${colorInfo.label.toLowerCase()} stool: ${colorInfo.clinicalSignificance}`,
            severity: mostCommonColor === 'bloody_red' || mostCommonColor === 'black' ? 'high' : 'medium'
          });
        }
      }
      
      // Determine overall health status
      const isHealthy = concerns.length === 0 || 
        !concerns.some(concern => concern.severity === 'high');
      
      return this.createSuccessResponse({
        isHealthy,
        consistencyDistribution,
        colorDistribution,
        concerns
      });
    } catch (error) {
      const analyticsError = this.handleAnalyticsError(error, 'analyzing stool health');
      return this.createErrorResponse(analyticsError);
    }
  }

  /**
   * Get stool patterns over time for trend analysis
   */
  public async getStoolPatternAnalysis(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    frequencyByDay: Record<string, number>;
    isRegular: boolean;
    averagePerDay: number;
    recommendations: string[];
  }>> {
    await this.ensureInitialized();
  
    try {
      this.verifyAuthorization(userId);
      
      const metricsResponse = await this.getPatientStoolMetrics(userId, patientId);
      if (!metricsResponse.success || !metricsResponse.data) {
        throw new AnalyticsError('Failed to retrieve stool metrics', 'FETCH_ERROR');
      }
      
      const metrics = metricsResponse.data;
      const entries = metrics.entries;
      
      if (entries.length === 0) {
        return this.createSuccessResponse({
          frequencyByDay: {},
          isRegular: true,
          averagePerDay: 0,
          recommendations: ['Begin recording stool observations for health monitoring']
        });
      }
      
      // Group entries by date
      const frequencyByDay: Record<string, number> = {};
      entries.forEach(entry => {
        const dateStr = entry.date.toString();
        if (!frequencyByDay[dateStr]) {
          frequencyByDay[dateStr] = 0;
        }
        frequencyByDay[dateStr]++;
      });
      
      // Calculate metrics
      const dayCount = Object.keys(frequencyByDay).length;
      const totalCount = entries.length;
      const averagePerDay = dayCount > 0 ? totalCount / dayCount : 0;
      
      // Determine regularity - if std deviation is less than 50% of mean
      const counts = Object.values(frequencyByDay);
      const mean = counts.reduce((sum, count) => sum + count, 0) / counts.length;
      const squaredDiffs = counts.map(count => Math.pow(count - mean, 2));
      const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / counts.length;
      const stdDev = Math.sqrt(variance);
      
      const isRegular = stdDev < (mean * 0.5);
      
      // Generate recommendations
      const recommendations: string[] = [];
      
      if (averagePerDay < 1) {
        recommendations.push('Frequency appears low. Consider monitoring hydration levels.');
      }
      
      if (!isRegular) {
        recommendations.push('Bowel movements show irregular patterns. This can indicate digestive issues.');
      }
      
      // Add general recommendation if none were added
      if (recommendations.length === 0) {
        recommendations.push('Current stool frequency appears normal and regular.');
      }
      
      return this.createSuccessResponse({
        frequencyByDay,
        isRegular,
        averagePerDay,
        recommendations
      });
    } catch (error) {
      const analyticsError = this.handleAnalyticsError(error, 'analyzing stool patterns');
      return this.createErrorResponse(analyticsError);
    }
  }
}

export const stoolAnalyticsService = StoolAnalyticsService.getInstance();