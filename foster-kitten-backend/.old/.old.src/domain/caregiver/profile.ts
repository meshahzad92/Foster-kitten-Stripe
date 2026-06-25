/**
 * File: profile.ts
 * Path: src/domain/caregiver
 */

// src/domain/caregiver/profile.ts

import { ISO8601Date } from '@/domain/shared/DateType';
import { CaregiverId } from './id';
import { CaregiverPhotoMetadata } from '@/domain/caregiver/index';

export interface CaregiverProfile {
  id: CaregiverId;
  name: string;
  email: string;
  age?: number;
  location?: {
    city?: string;
    state?: string;
  };
  photo?: CaregiverPhotoMetadata;
  metadata: {
    createdAt: ISO8601Date;
    updatedAt: ISO8601Date;
    version: number;
  };
}