/**
 * File: ProgressStorageMapper_DEPRECATED.ts
 * Path: src/infrastructure/firebase/mappers
 */

// src/infrastructure/firebase/mappers/ProgressStorageMapper.ts

import { Timestamp } from 'firebase/firestore';
import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';
import type {
  StoolConsistencyScore,
  StoolColor,
  StoolQuantity
} from '@/domain/progress/stool/types';
import { IStorageMapper, IPartialStorageMapper } from '@/api/interfaces/mappers/IStorageMapper';
import { createISO8601Date, ISO8601Date } from '@/domain/shared/DateType';
import type {
  FirestoreEntry,
  FirestoreGrowthEntry,
  FirestoreStoolEntry
} from '@/infrastructure/firebase/types';

// Define the union type locally for this mapper
// TODO(PROG-001): Remove this union type once separate mappers are implemented
type ProgressEntry = GrowthEntry | StoolEntry;

/**
 * @deprecated This mapper uses a combined approach for both growth and stool entries.
 * Use the specialized mappers instead:
 * - WeightStorageMapper for growth entries (see WeightStorageMapper.ts)
 * - StoolStorageMapper for stool entries (see StoolStorageMapper.ts)
 * 
 * This file will be removed once the migration is complete.
 * See issue PROG-001 for migration details.
 */
export class ProgressStorageMapper implements 
  IStorageMapper<ProgressEntry, FirestoreEntry, string>,
  IPartialStorageMapper<ProgressEntry, FirestoreEntry, string> {

  /**
   * Convert Firestore entry data to domain ProgressEntry
   * @deprecated Will be replaced by separate mappers for each entry type
   */
  toDomain(id: string, storage: FirestoreEntry): ProgressEntry {
    const baseEntry = {
      id,
      patientId: storage.patientId,
      date: this.timestampToDate(storage.date),
      time: storage.time,
      isNew: Boolean(storage.isNew),
      createdAt: this.timestampToDate(storage.createdAt),
      updatedAt: this.timestampToDate(storage.updatedAt)
    };

    if (storage.type === 'growth') {
      return {
        ...baseEntry,
        type: 'growth',
        weight: storage.weight !== null ? storage.weight : 0, // Handle null explicitly
        weightUnit: storage.weightUnit,
        growthNotes: storage.growthNotes ?? ''
      } as GrowthEntry;
    } else {
      return {
        ...baseEntry,
        type: 'stool',
        //consistency: storage.consistency,
        //color: storage.color,
        //quantity: storage.quantity,
        //observations: storage.observations ?? ''
      } as StoolEntry;
    }
  }

  /**
   * Convert domain ProgressEntry to Firestore data
   * @deprecated Will be replaced by separate mappers for each entry type
   */
  toStorage(domain: ProgressEntry): FirestoreEntry {
    const baseStorage = {
      patientId: domain.patientId,
      date: this.dateToTimestamp(domain.date),
      time: domain.time,
      isNew: domain.isNew,
      createdAt: this.dateToTimestamp(domain.createdAt),
      updatedAt: this.dateToTimestamp(domain.updatedAt)
    };

    if (domain.type === 'growth') {
      const growthDomain = domain as GrowthEntry;
      return {
        ...baseStorage,
        type: 'growth',
        weight: growthDomain.weight,
        weightUnit: growthDomain.weightUnit,
        growthNotes: growthDomain.growthNotes
      } as FirestoreGrowthEntry;
    } else {
      const stoolDomain = domain as StoolEntry;
      return {
        ...baseStorage,
        type: 'stool',
        consistency: stoolDomain.consistency,
        color: stoolDomain.color,
        quantity: stoolDomain.quantity,
        observations: stoolDomain.observations
      } as FirestoreStoolEntry;
    }
  }

  /**
   * Convert partial domain object to partial Firestore data
   * @deprecated Will be replaced by separate mappers for each entry type
   */
  partialToStorage(domain: Partial<ProgressEntry>): Partial<FirestoreEntry> {
    const result: Partial<FirestoreEntry> = {};
    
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
    
    if (domain.type !== undefined) {
      result.type = domain.type;
      
      if (domain.type === 'growth') {
        const growthDomain = domain as Partial<GrowthEntry>;
        if (growthDomain.weight !== undefined) {
          (result as Partial<FirestoreGrowthEntry>).weight = growthDomain.weight;
        }
        
        if (growthDomain.weightUnit !== undefined) {
          (result as Partial<FirestoreGrowthEntry>).weightUnit = growthDomain.weightUnit;
        }
        
        if (growthDomain.growthNotes !== undefined) {
          (result as Partial<FirestoreGrowthEntry>).growthNotes = growthDomain.growthNotes;
        }
      } else if (domain.type === 'stool') {
        const stoolDomain = domain as Partial<StoolEntry>;
        if (stoolDomain.consistency !== undefined) {
          (result as Partial<FirestoreStoolEntry>).consistency = stoolDomain.consistency;
        }
        
        if (stoolDomain.color !== undefined) {
          (result as Partial<FirestoreStoolEntry>).color = stoolDomain.color;
        }
        
        if (stoolDomain.quantity !== undefined) {
          (result as Partial<FirestoreStoolEntry>).quantity = stoolDomain.quantity;
        }
        
        if (stoolDomain.observations !== undefined) {
          (result as Partial<FirestoreStoolEntry>).observations = stoolDomain.observations;
        }
      }
    }
    
    return result;
  }

  /**
   * Convert partial Firestore data to partial domain object
   * @deprecated Will be replaced by separate mappers for each entry type
   */
  partialToDomain(storage: Partial<FirestoreEntry>, id?: string): Partial<ProgressEntry> {
    const result: Partial<ProgressEntry> = {};
    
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
    
    if (storage.type !== undefined) {
      //result.type = storage.type;
      
      if (storage.type === 'growth') {
        const growthStorage = storage as Partial<FirestoreGrowthEntry>;
        if (growthStorage.weight !== undefined) {
          (result as Partial<GrowthEntry>).weight = growthStorage.weight !== null ? growthStorage.weight : 0; // Handle null explicitly
        }
        
        if (growthStorage.weightUnit !== undefined) {
          (result as Partial<GrowthEntry>).weightUnit = growthStorage.weightUnit;
        }
        
        if (growthStorage.growthNotes !== undefined) {
          (result as Partial<GrowthEntry>).growthNotes = growthStorage.growthNotes;
        }
      } else if (storage.type === 'stool') {
        const stoolStorage = storage as Partial<FirestoreStoolEntry>;
        if (stoolStorage.consistency !== undefined) {
          (result as Partial<StoolEntry>).consistency = stoolStorage.consistency;
        }
        
        if (stoolStorage.color !== undefined) {
          (result as Partial<StoolEntry>).color = stoolStorage.color;
        }
        
        if (stoolStorage.quantity !== undefined) {
          (result as Partial<StoolEntry>).quantity = stoolStorage.quantity;
        }
        
        if (stoolStorage.observations !== undefined) {
          (result as Partial<StoolEntry>).observations = stoolStorage.observations;
        }
      }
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

/**
 * @deprecated Use the specialized mappers instead:
 * - import { weightStorageMapper } from './WeightStorageMapper'
 * - import { stoolStorageMapper } from './StoolStorageMapper'
 */
export const progressStorageMapper = new ProgressStorageMapper();