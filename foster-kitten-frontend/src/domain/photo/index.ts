/**
 * File: index.ts
 * Path: src/domain/photo
 */

// src/domain/photo/index.ts

// Re-export PhotoMetadata from the patient domain to avoid duplication
export type { PhotoMetadata } from '@/domain/patient/photo';

// Keep this import that's needed for date formatting
import type { ISO8601Date } from '@/domain/shared/DateType';
export type { ISO8601Date };