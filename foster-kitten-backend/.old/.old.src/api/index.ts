/**
 * File: index.ts
 * Path: src/api
 */

// src/api/index.ts

// Core services
export { analyticsService } from '@/api/services/analytics/AnalyticsService';
export { patientRecordService } from '@/api/services/patient/PatientRecordService';
// Specialized progress services (preferred)
export { weightService } from '@/api/services/weight/WeightService';
export { stoolService } from '@/api/services/stool/StoolService';
export { uriService } from '@/api/services/uri/UriService';
// Deprecated combined service
/**
 * @deprecated Use weightService, stoolService, or uriService directly based on your needs.
 * See issue PROG-001 for migration details.
 */
// Commented out export of progressService, which has been fully deprecated.
//export { progressService } from '@/api/services/progress/ProgressService';

// Base service and types
export { BaseService } from '@/api/services/common/BaseService';
export type { ServiceResponse, ServiceError } from '@/api/services/common/BaseService';

// Domain types
export type { ISO8601Date } from '@/domain/shared/DateType';
export { createISO8601Date, isISO8601Date } from '@/domain/shared/DateType';

// Analytics domain types
export type { 
  GrowthMetrics,
  StoolMetrics,
  WeightData,
  MeasurementQuality 
} from '@/domain/analytics';

// Progress domain types - specialized imports
export type { GrowthEntry } from '@/domain/progress/weight/weight.types';
export type { StoolEntry } from '@/domain/progress/stool/stool.types';
export type { UriEntry } from '@/domain/progress/uri/entry';
export type {
  UriSymptomType,
  UriSeverityScore,
  UriCareRecommendation
} from '@/domain/progress/uri/types';

// TODO(PROG-001): Remove deprecated exports once migration is complete
// These types are deprecated and imported from the old combined module
export type {} from '@/domain/progress/types';