/**
 * File: AnalyticsBaseService.ts
 * Path: src/api/services/analytics
 */

// src/api/services/analytics/AnalyticsBaseService.ts

import { BaseService, type ServiceResponse, ServiceOperationError } from '../common/BaseService';
import type { ISO8601Date } from '@/domain/shared/DateType';
import { createISO8601Date } from '@/domain/shared/DateType';
import type { MeasurementQuality } from '@/domain/analytics';
import type { PatientProfile } from '@/domain/patient';
import { PatientId } from '@/domain/patient';
import { calculateAgeInDays, createUTCDate, getCurrentUTCDate, getDaysBetween } from '@/utils/dates/dateUtils';
import {
  collection,
  doc,
  query,
  getDoc,
  Timestamp,
} from 'firebase/firestore';
import { db, auth } from '@/config/firebase';

/**
 * Base analytics error class for consistent error handling
 */
export class AnalyticsError extends ServiceOperationError {
  constructor(message: string, code: string = 'ANALYTICS_ERROR', originalError?: unknown) {
    super('AnalyticsService', message, code, originalError);
  }
}

/**
 * Base class for all analytics services
 * Provides common functionality for initialization, error handling,
 * and shared utility methods.
 */
export abstract class AnalyticsBaseService extends BaseService {
  /**
   * Creates a new analytics service instance
   * @param serviceName Specific name of the analytics service
   */
  protected constructor(serviceName: string) {
    super(serviceName);
  }

  /**
   * Common health check implementation for analytics services
   */
  public override async healthCheck(): Promise<boolean> {
    try {
      // Only attempt health check if user is authenticated
      if (!auth.currentUser) {
        console.log(`${this.serviceName} health check deferred - authentication required`);
        return false;
      }
      
      // Check only current user's document
      const userId = auth.currentUser.uid;
      const userDocRef = doc(db, 'users', userId);
      await getDoc(userDocRef);
      return true;
    } catch (error) {
      console.error(`${this.serviceName} health check failed:`, error);
      return false;
    }
  }

  /**
   * Common initialization for analytics services
   */
  protected override async initializeService(): Promise<void> {
    try {
      // Check if user is authenticated
      if (!auth.currentUser) {
        console.log(`${this.serviceName} initialization deferred - authentication required`);
        // Don't throw an error, just mark as not initialized and wait
        return;
      }
      
      // Only try to access the current user's data
      const userId = auth.currentUser.uid;
      const userDocRef = doc(db, 'users', userId);
      await getDoc(userDocRef);
    } catch (error) {
      console.warn(`${this.serviceName} initialization delayed:`, error);
      throw new AnalyticsError(`Failed to initialize ${this.serviceName}`, 'INITIALIZATION_FAILED', error);
    }
  }

  /**
   * Override the ensureInitialized method with analytics-specific handling
   */
  protected override async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      // Try to initialize again before failing
      if (auth.currentUser) {
        try {
          await this.initialize();
          console.log(`${this.serviceName} initialized on demand`);
        } catch (error) {
          console.warn(`Failed to initialize ${this.serviceName} on demand:`, error);
          // Don't throw, continue with reduced functionality
        }
      } else {
        console.warn(`${this.serviceName} requires authentication`);
      }
    }
  }

  /**
   * Helper method to safely get entry date strings from various formats
   */
  protected getEntryDateString(date: unknown): string {
    if (date instanceof Timestamp) {
      return date.toDate().toISOString().split('T')[0];
    }
    if (typeof date === 'string') {
      return date.includes('T') ? date.split('T')[0] : date;
    }
    return new Date().toISOString().split('T')[0];
  }

  /**
   * Verify that a user is authorized to access data
   * @throws AnalyticsError if not authorized
   */
  protected verifyAuthorization(userId: string): void {
    if (!auth.currentUser || auth.currentUser.uid !== userId) {
      throw new AnalyticsError('Not authorized to access this data', 'AUTH_ERROR');
    }
  }

  /**
   * Get a collection reference for a patient's progress entries
   */
  protected getProgressCollectionRef(userId: string, patientId: PatientId) {
    return collection(db, `users/${userId}/patients/${patientId}/progress`);
  }

  /**
   * Get a document reference for a patient
   */
  protected getPatientDocRef(userId: string, patientId: PatientId) {
    return doc(db, `users/${userId}/patients/${patientId}`);
  }

  /**
   * Calculate measurement quality from a set of entries
   */
  protected calculateMeasurementQuality<T extends { date: ISO8601Date, time: string }>(entries: T[]): MeasurementQuality {
    if (!entries?.length || entries.length < 2) {
      return {
        totalRecords: entries?.length ?? 0,
        averageMeasurementGap: 0,
        lastMeasurementAge: entries?.length ? 
          getDaysBetween(createUTCDate(entries[0].date.toString()), getCurrentUTCDate()) : 
          0,
        daysTracked: 0
      };
    }

    try {
      const sortedEntries = [...entries].sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) {
          return dateCompare;
        }
        return b.time.localeCompare(a.time);
      });

      const sortedDates = sortedEntries.map(e => createUTCDate(e.date as string));
      const now = getCurrentUTCDate();
      const gaps: number[] = [];
      
      for (let i = 0; i < sortedDates.length - 1; i++) {
        const daysDiff = getDaysBetween(sortedDates[i + 1], sortedDates[i]);
        if (daysDiff > 0) {
          gaps.push(daysDiff);
        }
      }
      
      const lastMeasurementAge = getDaysBetween(sortedDates[0], now);
      if (lastMeasurementAge > 0) {
        gaps.push(lastMeasurementAge);
      }
      
      const daysTracked = getDaysBetween(sortedDates[sortedDates.length - 1], now);
      const averageGap = gaps.length > 0 ? 
        Math.round((gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length) * 10) / 10 : 
        0;
      
      return {
        totalRecords: entries.length,
        averageMeasurementGap: averageGap,
        lastMeasurementAge: Math.floor(lastMeasurementAge),
        daysTracked: Math.max(1, Math.ceil(daysTracked))
      };
    } catch (error) {
      console.error('Error calculating measurement quality:', error);
      return {
        totalRecords: entries.length,
        averageMeasurementGap: 0,
        lastMeasurementAge: 0,
        daysTracked: 1
      };
    }
  }

  /**
   * Extract patient information from Firestore data
   */
  protected extractPatientInfo(patientData: any, patientId: PatientId): {
    id: PatientId;
    name: string;
    ageInDays: number;
    startDate: ISO8601Date;
    dob: ISO8601Date;
    dateEnded?: ISO8601Date;
  } {
    if (!patientData) {
      return {
        id: patientId,
        name: '',
        ageInDays: 0,
        startDate: createISO8601Date(new Date().toISOString().split('T')[0]),
        dob: createISO8601Date(new Date().toISOString().split('T')[0]),
        dateEnded: undefined
      };
    }

    // Only include dateEnded if patient is not active and has discharge data
    const hasDischargeDate = patientData.status !== 'active' && patientData.discharge?.date;
    
    return {
      id: patientId,
      name: patientData.name,
      ageInDays: calculateAgeInDays(this.getEntryDateString(patientData.dateOfBirth)),
      startDate: createISO8601Date(this.getEntryDateString(patientData.intake.date)),
      dob: createISO8601Date(this.getEntryDateString(patientData.dateOfBirth)),
      // Only include dateEnded for non-active patients with discharge info
      dateEnded: hasDischargeDate ? 
        createISO8601Date(this.getEntryDateString(patientData.discharge.date)) : 
        undefined
    };
  }

  /**
   * Standard error handler for all analytics operations
   */
  protected handleAnalyticsError(error: unknown, errorContext: string): Error {
    if (error instanceof AnalyticsError) {
      return error;
    }
    
    return new AnalyticsError(
      error instanceof Error ? error.message : `Unknown error during ${errorContext}`,
      'ANALYTICS_ERROR',
      error
    );
  }

  /**
   * Get growth milestones for a given age from the reference data
   */
  public async getGrowthMilestones(ageInDays: number): Promise<ServiceResponse<{
    expectedWeightOz: { min: number; max: number } | null;
    expectedWeightG: { min: number; max: number } | null;
    recommendedFrequency: string;
  }>> {
    await this.ensureInitialized();

    try {
      const { KITTEN_DEVELOPMENT_STAGES } = await import('@/features/analytics/types/ageWeightDataDays');
      
      const stage = KITTEN_DEVELOPMENT_STAGES.find(
        s => parseInt(s.age) === ageInDays
      );
      
      if (!stage) {
        return this.createSuccessResponse({
          expectedWeightOz: null,
          expectedWeightG: null,
          recommendedFrequency: 'Every 2 Days'
        });
      }
      
      const expectedWeightOz = stage.weightOz ? 
        { 
          min: parseFloat(stage.weightOz.split('-')[0]), 
          max: parseFloat(stage.weightOz.split('-')[1]) 
        } : null;
        
      const expectedWeightG = stage.weightGrams ? 
        { 
          min: parseFloat(stage.weightGrams.split('-')[0]), 
          max: parseFloat(stage.weightGrams.split('-')[1]) 
        } : null;
      
      return this.createSuccessResponse({
        expectedWeightOz,
        expectedWeightG,
        recommendedFrequency: stage.frequencyOfWeighing
      });
    } catch (error) {
      const analyticsError = this.handleAnalyticsError(error, 'fetching growth milestones');
      return this.createErrorResponse(analyticsError);
    }
  }
}