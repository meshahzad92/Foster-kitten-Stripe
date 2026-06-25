/**
 * File: types.ts
 * Path: src/domain/shared
 */

// src/domain/shared/types.ts

import { ISO8601Date } from '@/domain/shared/DateType';

/**
 * Base interface for all domain entities
 */
export interface BaseEntity {
  id: string;
  createdAt: ISO8601Date;
  updatedAt: ISO8601Date;
}

/**
 * Base interface for all domain entries
 */
export interface BaseEntry extends BaseEntity {
  patientId: string;
  date: ISO8601Date;
  time: string; // HH:mm format
  isNew: boolean;
}