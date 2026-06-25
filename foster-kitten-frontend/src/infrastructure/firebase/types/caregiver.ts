/**
 * File: caregiver.ts
 * Path: src/infrastructure/firebase/types
 */

// src/infrastructure/firebase/types/caregiver.ts
import { Timestamp } from 'firebase/firestore';
import type { PhotoMetadata } from '@/domain/photo';

export interface FirestoreCaregiverProfile {
  name: string;
  email: string;
  age?: number;
  location?: {
    city?: string;
    state?: string;
  };
  photo?: {
    url: string;
    path: string;
    uploadedAt: Timestamp | string;  // Support both Timestamp and ISO string
    adjustments?: PhotoMetadata['adjustments'];
  };
  metadata: {
    createdAt: Timestamp | string;  // Support both Timestamp and ISO string
    updatedAt: Timestamp | string;  // Support both Timestamp and ISO string
    version: number;
  };
}