/**
 * File: index.ts
 * Path: src/domain/progress
 */

// src/domain/progress/index.ts

// Export from specific modules with proper re-export syntax for isolatedModules
export type { GrowthEntry } from './weight/weight.types';
export type { StoolEntry } from './stool/stool.types';

// Export other members from these modules
export * from './weight/weight.types';
export * from './stool/stool.types';
export * from './stool/constants';
export * from './weight/WeightAnalysisService';

// Note: types.ts is deprecated but still exported for backward compatibility
// These exports should be removed gradually as components are updated
// Commented out export of types.ts, which has been fully deprecated.
// export * from './types';