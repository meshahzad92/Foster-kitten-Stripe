/**
 * File: StoolStorageMapper.ts
 * Path: src/infrastructure/firebase/mappers
 */

// src/infrastructure/firebase/mappers/StoolStorageMapper.ts

import { Timestamp, FieldValue } from 'firebase/firestore';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';
import type {
  StoolConsistencyScore,
  StoolColor,
  StoolQuantity
} from '@/domain/progress/stool/types';
import { IStorageMapper, IPartialStorageMapper } from '@/api/interfaces/mappers/IStorageMapper';
import { createISO8601Date, ISO8601Date } from '@/domain/shared/DateType';
import type { FirestoreStoolEntry } from '@/infrastructure/firebase/types';
import type { PatientId } from '@/domain/patient';

/**
 * Mapper for StoolEntry ↔ FirestoreStoolEntry conversion
 */
export class StoolStorageMapper implements 
  IStorageMapper<StoolEntry, FirestoreStoolEntry, string>,
  IPartialStorageMapper<StoolEntry, FirestoreStoolEntry, string> {

  /**
   * Convert Firestore stool entry data to domain StoolEntry
   */
  toDomain(id: string, storage: FirestoreStoolEntry): StoolEntry {
    return {
      id,
      patientId: storage.patientId,
      date: this.timestampToDate(storage.date),
      time: storage.time,
      isNew: Boolean(storage.isNew),
      createdAt: this.timestampToDate(storage.createdAt),
      updatedAt: this.timestampToDate(storage.updatedAt),
      type: 'stool',
      consistency: storage.consistency,
      color: storage.color,
      quantity: storage.quantity,
      observations: storage.observations ?? ''
    };
  }

  /**
   * Convert domain StoolEntry to Firestore data
   */
  toStorage(domain: StoolEntry): FirestoreStoolEntry {
    return {
      patientId: domain.patientId,
      date: this.dateToTimestamp(domain.date),
      time: domain.time,
      isNew: domain.isNew,
      createdAt: this.dateToTimestamp(domain.createdAt),
      updatedAt: this.dateToTimestamp(domain.updatedAt),
      type: 'stool',
      consistency: domain.consistency,
      color: domain.color,
      quantity: domain.quantity,
      observations: domain.observations
    };
  }

  /**
   * Convert partial domain StoolEntry to partial Firestore data
   */
  partialToStorage(domain: Partial<StoolEntry>): Partial<FirestoreStoolEntry> {
    const result: Partial<FirestoreStoolEntry> = {};
    
    if (domain.patientId !== undefined) {
      result.patientId = domain.patientId;
    }
    
    if (domain.date !== undefined) {
      result.date = this.dateToTimestamp(domain.date);
    }
    
    if (domain.time !== undefined) {
      result.time = domain.time;
    }
    
    if (domain.isNew !== undefined) {
      result.isNew = domain.isNew;
    }
    
    if (domain.createdAt !== undefined) {
      result.createdAt = this.dateToTimestamp(domain.createdAt);
    }
    
    if (domain.updatedAt !== undefined) {
      result.updatedAt = this.dateToTimestamp(domain.updatedAt);
    }
    
    // Always set the type for stool entries
    result.type = 'stool';
    
    if (domain.consistency !== undefined) {
      result.consistency = domain.consistency;
    }
    
    if (domain.color !== undefined) {
      result.color = domain.color;
    }
    
    if (domain.quantity !== undefined) {
      result.quantity = domain.quantity;
    }
    
    if (domain.observations !== undefined) {
      result.observations = domain.observations;
    }
    
    return result;
  }

  /**
   * Convert partial Firestore data to partial domain object
   */
  partialToDomain(storage: Partial<FirestoreStoolEntry>, id?: string): Partial<StoolEntry> {
    const result: Partial<StoolEntry> = {};
    
    if (id) {
      result.id = id;
    }
    
    if (storage.patientId !== undefined) {
      result.patientId = storage.patientId;
    }
    
    if (storage.date !== undefined) {
      result.date = this.timestampToDate(storage.date);
    }
    
    if (storage.time !== undefined) {
      result.time = storage.time;
    }
    
    if (storage.isNew !== undefined) {
      result.isNew = storage.isNew;
    }
    
    if (storage.createdAt !== undefined) {
      result.createdAt = this.timestampToDate(storage.createdAt);
    }
    
    if (storage.updatedAt !== undefined) { 
      result.updatedAt = this.timestampToDate(storage.updatedAt);
    }
    
    // Always set the type for stool entries
    result.type = 'stool';
    
    if (storage.consistency !== undefined) {
      result.consistency = storage.consistency;
    }
    
    if (storage.color !== undefined) {
      result.color = storage.color;
    }
    
    if (storage.quantity !== undefined) {
      result.quantity = storage.quantity;
    }
    
    if (storage.observations !== undefined) {
      result.observations = storage.observations;
    }
    
    return result;
  }

  /**
   * Convert ISO8601Date to Firestore Timestamp
   * @private
   */
  private dateToTimestamp(date: ISO8601Date | undefined): Timestamp {
    if (!date) return Timestamp.now();
    return Timestamp.fromDate(new Date(date));
  }

  /**
   * Convert Firestore Timestamp to ISO8601Date
   * @private
   */
  private timestampToDate(timestamp: Timestamp | undefined): ISO8601Date {
    if (!timestamp) return createISO8601Date(new Date().toISOString().split('T')[0]);
    return createISO8601Date(timestamp.toDate().toISOString().split('T')[0]);
  }
}

// Create singleton instance
export const stoolStorageMapper = new StoolStorageMapper();