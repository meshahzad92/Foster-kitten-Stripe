/**
 * File: AnalyticsService.ts
 * Path: src/api/services/analytics
 */

// src/api/services/analytics/AnalyticsService.ts
// (For backward compatibility with existing components)

import { BaseService, type ServiceResponse } from '../common/BaseService';
import type { GrowthMetrics, StoolMetrics } from '@/domain/analytics';
import { PatientId } from '@/domain/patient';
import { weightAnalyticsService } from './WeightAnalyticsService';
import { stoolAnalyticsService } from './StoolAnalyticsService';

/**
 * @deprecated Use specialized services (weightAnalyticsService, stoolAnalyticsService) directly instead.
 * This service is maintained for backward compatibility and will be removed in a future release.
 * 
 * This service acts as a facade to maintain backward compatibility
 * with existing components while delegating to specialized services
 */
export class AnalyticsService extends BaseService {
  private static instance: AnalyticsService;

  private constructor() {
    super('AnalyticsService');
    console.warn(
      'AnalyticsService is deprecated and will be removed in a future release. ' +
      'Use weightAnalyticsService and stoolAnalyticsService directly instead.'
    );
  }

  static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  /**
   * Override initialize to ensure all delegated services are initialized
   */
  public override async initialize(): Promise<void> {
    if (this.initialized) {
      return Promise.resolve();
    }
    
    await Promise.all([
      weightAnalyticsService.initialize(), 
      stoolAnalyticsService.initialize()
    ]);

    // If all services are initialized, mark this one as initialized too
    this.initialized = true;
    return Promise.resolve();
  }

  /**
   * Health check will check the health of all delegated services
   */
  public override async healthCheck(): Promise<boolean> {
    const [weightHealth, stoolHealth] = await Promise.all([
      weightAnalyticsService.healthCheck(),
      stoolAnalyticsService.healthCheck()
    ]);

    return weightHealth && stoolHealth;
  }

  /**
   * Initialize all delegated services
   */
  protected override async initializeService(): Promise<void> {
    await Promise.all([
      weightAnalyticsService.initialize(), 
      stoolAnalyticsService.initialize()
    ]);
  }

  /**
   * @deprecated Use weightAnalyticsService.getPatientGrowthMetrics() instead
   * Delegate to WeightAnalyticsService
   */
  public async getPatientGrowthMetrics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<GrowthMetrics>> {
    console.warn(
      'AnalyticsService.getPatientGrowthMetrics is deprecated. ' +
      'Use weightAnalyticsService.getPatientGrowthMetrics() instead.'
    );
    return weightAnalyticsService.getPatientGrowthMetrics(userId, patientId);
  }

  /**
   * @deprecated Use stoolAnalyticsService.getPatientStoolMetrics() instead
   * Delegate to StoolAnalyticsService
   */
  public async getPatientStoolMetrics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<StoolMetrics>> {
    console.warn(
      'AnalyticsService.getPatientStoolMetrics is deprecated. ' +
      'Use stoolAnalyticsService.getPatientStoolMetrics() instead.'
    );
    return stoolAnalyticsService.getPatientStoolMetrics(userId, patientId);
  }

  /**
   * @deprecated Use weightAnalyticsService.getGrowthMilestones() instead
   * Delegate to WeightAnalyticsService
   */
  public async getGrowthMilestones(ageInDays: number): Promise<ServiceResponse<{
    expectedWeightOz: { min: number; max: number } | null;
    expectedWeightG: { min: number; max: number } | null;
    recommendedFrequency: string;
  }>> {
    console.warn(
      'AnalyticsService.getGrowthMilestones is deprecated. ' +
      'Use weightAnalyticsService.getGrowthMilestones() instead.'
    );
    return weightAnalyticsService.getGrowthMilestones(ageInDays);
  }
}

/**
 * @deprecated Import specialized services directly:
 * import { weightAnalyticsService } from './WeightAnalyticsService';
 * import { stoolAnalyticsService } from './StoolAnalyticsService';
 */
export const analyticsService = AnalyticsService.getInstance();