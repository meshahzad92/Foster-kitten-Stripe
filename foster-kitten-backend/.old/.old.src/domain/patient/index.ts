/**
 * File: index.ts
 * Path: src/domain/patient
 */

// src/domain/types/patient/index.ts
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
export * from './discharge';
export * from './errors';
export * from './id';
export * from './photo';
export * from './profile';
export * from './sex';
export * from './status';
export * from './validation';
export * from './weight';
export * from './types';

export type { ISO8601Date };
export { createISO8601Date };