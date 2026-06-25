/**
 * File: photo.ts
 * Path: src/domain/patient
 */

// src/domain/patient/photo.ts

import { ISO8601Date } from '@/domain/shared/DateType';

export interface PhotoMetadata {
    url: string;
    path: string;
    uploadedAt: ISO8601Date;
    adjustments?: {
      scale: number;
      position: { x: number; y: number };
    };
  }

export type PhotoAdjustments = NonNullable<PhotoMetadata['adjustments']>;