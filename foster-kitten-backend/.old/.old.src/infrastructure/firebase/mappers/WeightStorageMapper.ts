/**
 * File: WeightStorageMapper.ts
 * Path: src/infrastructure/firebase/mappers
 */

// src/infrastructure/firebase/mappers/WeightStorageMapper.ts

import { Timestamp, FieldValue } from 'firebase/firestore';
import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
import { IStorageMapper, IPartialStorageMapper } from '@/api/interfaces/mappers/IStorageMapper';
import { createISO8601Date, ISO8601Date } from '@/domain/shared/DateType';
import type { FirestoreGrowthEntry } from '@/infrastructure/firebase/types';
import type { PatientId } from '@/domain/patient';

/**
 * Mapper for GrowthEntry ↔ FirestoreGrowthEntry conversion
 */
export class WeightStorageMapper implements 
  IStorageMapper<GrowthEntry, FirestoreGrowthEntry, string>,
  IPartialStorageMapper<GrowthEntry, FirestoreGrowthEntry, string> {

  /**
   * Convert Firestore growth entry data to domain GrowthEntry
   */
  toDomain(id: string, storage: FirestoreGrowthEntry): GrowthEntry {
    return {
      id,
      patientId: storage.patientId,
      date: this.timestampToDate(storage.date),
      time: storage.time,
      isNew: Boolean(storage.isNew),
      createdAt: this.timestampToDate(storage.createdAt),
      updatedAt: this.timestampToDate(storage.updatedAt),
      type: 'growth',
      weight: storage.weight !== null ? storage.weight : 0, // Handle null explicitly
      weightUnit: storage.weightUnit,
      growthNotes: storage.growthNotes ?? ''
    };
  }

  /**
   * Convert domain GrowthEntry to Firestore data
   */
  toStorage(domain: GrowthEntry): FirestoreGrowthEntry {
    return {
      patientId: domain.patientId,
      date: this.dateToTimestamp(domain.date),
      time: domain.time,
      isNew: domain.isNew,
      createdAt: this.dateToTimestamp(domain.createdAt),
      updatedAt: this.dateToTimestamp(domain.updatedAt),
      type: 'growth',
      weight: domain.weight,
      weightUnit: domain.weightUnit,
      growthNotes: domain.growthNotes
    };
  }

  /**
   * Convert partial domain GrowthEntry to partial Firestore data
   */
  partialToStorage(domain: Partial<GrowthEntry>): Partial<FirestoreGrowthEntry> {
    const result: Partial<FirestoreGrowthEntry> = {};
    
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
    
    // Always set the type for growth entries
    result.type = 'growth';
    
    if (domain.weight !== undefined) {
      result.weight = domain.weight;
    }
    
    if (domain.weightUnit !== undefined) {
      result.weightUnit = domain.weightUnit;
    }
    
    if (domain.growthNotes !== undefined) {
      result.growthNotes = domain.growthNotes;
    }
    
    return result;
  }

  /**
   * Convert partial Firestore data to partial domain object
   */
  partialToDomain(storage: Partial<FirestoreGrowthEntry>, id?: string): Partial<GrowthEntry> {
    const result: Partial<GrowthEntry> = {};
    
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
    
    // Always set the type for growth entries
    result.type = 'growth';
    
    if (storage.weight !== undefined) {
      result.weight = storage.weight !== null ? storage.weight : 0; // Handle null explicitly
    }
    
    if (storage.weightUnit !== undefined) {
      result.weightUnit = storage.weightUnit;
    }
    
    if (storage.growthNotes !== undefined) {
      result.growthNotes = storage.growthNotes;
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
export const weightStorageMapper = new WeightStorageMapper();