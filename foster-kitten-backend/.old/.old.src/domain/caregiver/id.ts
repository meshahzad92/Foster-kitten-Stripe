/**
 * File: id.ts
 * Path: src/domain/caregiver
 */

// src/domain/caregiver/id.ts

import { Brand } from "../types/brand";

export type CaregiverId = Brand<string, 'CaregiverId'>;

export function createCaregiverId(id: string): CaregiverId {
  return id as CaregiverId;
}

// src/domain/caregiver/photo.ts
import { ISO8601Date } from '@/domain/shared/DateType';

export interface CaregiverPhotoMetadata {
  url: string;
  path: string;
  uploadedAt: ISO8601Date;
  adjustments?: {
    scale: number;
    position: { x: number; y: number };
  };
}