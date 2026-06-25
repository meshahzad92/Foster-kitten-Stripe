/**
 * File: index.ts
 * Path: src/infrastructure/firebase
 */

// src/infrastructure/firebase/index.ts

// Re-export types
export * from './types';

// Re-export mapper instances
export { patientStorageMapper } from './mappers/PatientStorageMapper';
//export { progressStorageMapper } from './mappers/ProgressStorageMapper';
export { weightStorageMapper } from './mappers/WeightStorageMapper';
export { stoolStorageMapper } from './mappers/StoolStorageMapper';
export { uriStorageMapper } from './mappers/UriStorageMapper';