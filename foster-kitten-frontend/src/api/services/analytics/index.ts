/**
 * File: index.ts
 * Path: src/api/services/analytics
 */

// src/api/services/analytics/index.ts

// Export specialized services
export { weightAnalyticsService } from './WeightAnalyticsService';
export { stoolAnalyticsService } from './StoolAnalyticsService';

// Export base service and error type
export { AnalyticsBaseService, AnalyticsError } from './AnalyticsBaseService';

// NOTE: The deprecated analyticsService has been removed from exports.
// Use the specialized services directly instead.