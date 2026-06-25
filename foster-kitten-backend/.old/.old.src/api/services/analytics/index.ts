/**
 * File: index.ts
 * Path: src/api/services/analytics
 */

// src/api/services/analytics/index.ts

// Export deprecated legacy service (for backward compatibility)
export { analyticsService } from './AnalyticsService';

// Export specialized services (preferred for new code)
export { weightAnalyticsService } from './WeightAnalyticsService';
export { stoolAnalyticsService } from './StoolAnalyticsService';

// Export base service and error type
export { AnalyticsBaseService, AnalyticsError } from './AnalyticsBaseService';