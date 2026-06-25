/**
 * File: CaregiverStorageMapper.ts
 * Path: src/infrastructure/firebase/mappers
 */

// src/infrastructure/firebase/mappers/CaregiverStorageMapper.ts

import { Timestamp } from 'firebase/firestore';
import { 
  IStorageMapper,
  IPartialStorageMapper 
} from '@/api/interfaces/mappers/IStorageMapper';
import type {
  CaregiverProfile,
  CaregiverId
} from '@/domain/caregiver';
import { createCaregiverId } from '@/domain/caregiver';
import { createISO8601Date, ISO8601Date } from '@/domain/shared/DateType';
import type { PhotoMetadata } from '@/domain/photo';
import type { FirestoreCaregiverProfile } from '@/infrastructure/firebase/types/caregiver';

/**
 * Mapper for PhotoMetadata ↔ FirestorePhotoMetadata conversion
 */
export class CaregiverPhotoStorageMapper implements IStorageMapper<PhotoMetadata, FirestoreCaregiverProfile['photo']> {
  toDomain(_id: string, storage: FirestoreCaregiverProfile['photo']): PhotoMetadata {
    if (!storage) throw new Error('Photo data is required');
    
    const uploadedAt = storage.uploadedAt instanceof Timestamp 
      ? storage.uploadedAt.toDate()
      : new Date(storage.uploadedAt);

    const data: PhotoMetadata = {
      url: storage.url,
      path: storage.path,
      uploadedAt: createISO8601Date(uploadedAt)
    };

    // Only include adjustments if they exist
    if (storage.adjustments) {
      data.adjustments = storage.adjustments;
    }

    return data;
  }

  toStorage(domain: PhotoMetadata): FirestoreCaregiverProfile['photo'] {
    const data = {
      url: domain.url,
      path: domain.path,
      uploadedAt: Timestamp.fromDate(new Date(domain.uploadedAt))
    };

    // Only include adjustments if they exist
    if (domain.adjustments) {
      return { ...data, adjustments: domain.adjustments };
    }

    return data;
  }
}

/**
 * Mapper for CaregiverProfile ↔ FirestoreCaregiverProfile conversion
 */
export class CaregiverStorageMapper implements 
  IStorageMapper<CaregiverProfile, FirestoreCaregiverProfile, string>,
  IPartialStorageMapper<CaregiverProfile, FirestoreCaregiverProfile, string> {
  
  private photoMapper = new CaregiverPhotoStorageMapper();

  /**
   * Convert Firestore caregiver data to domain CaregiverProfile
   */
  toDomain(id: string, storage: FirestoreCaregiverProfile): CaregiverProfile {
    const createdAt = storage.metadata.createdAt instanceof Timestamp 
      ? storage.metadata.createdAt.toDate()
      : new Date(storage.metadata.createdAt);
    
    const updatedAt = storage.metadata.updatedAt instanceof Timestamp 
      ? storage.metadata.updatedAt.toDate()
      : new Date(storage.metadata.updatedAt);

    const profile: CaregiverProfile = {
      id: createCaregiverId(id),
      name: storage.name,
      email: storage.email,
      metadata: {
        createdAt: createISO8601Date(createdAt),
        updatedAt: createISO8601Date(updatedAt),
        version: storage.metadata.version
      }
    };

    if (storage.age !== undefined) {
      profile.age = storage.age;
    }

    if (storage.location) {
      profile.location = storage.location;
    }

    if (storage.photo) {
      profile.photo = this.photoMapper.toDomain('', storage.photo);
    }

    return profile;
  }

  /**
   * Convert domain CaregiverProfile to Firestore data
   */
  toStorage(domain: CaregiverProfile): FirestoreCaregiverProfile {
    const data: FirestoreCaregiverProfile = {
      name: domain.name,
      email: domain.email,
      metadata: {
        createdAt: Timestamp.fromDate(new Date(domain.metadata.createdAt)),
        updatedAt: Timestamp.fromDate(new Date(domain.metadata.updatedAt)),
        version: domain.metadata.version
      }
    };

    if (domain.age !== undefined) {
      data.age = domain.age;
    }

    if (domain.location) {
      data.location = domain.location;
    }

    if (domain.photo) {
      data.photo = this.photoMapper.toStorage(domain.photo);
    }

    return data;
  }

  /**
   * Convert partial Firestore data to partial domain object
   */
  partialToDomain(storage: Partial<FirestoreCaregiverProfile>, id?: string): Partial<CaregiverProfile> {
    const result: Partial<CaregiverProfile> = {};
    
    if (id) {
      result.id = createCaregiverId(id);
    }
    
    if (storage.name !== undefined) {
      result.name = storage.name;
    }
    
    if (storage.email !== undefined) {
      result.email = storage.email;
    }
    
    if (storage.age !== undefined) {
      result.age = storage.age;
    }
    
    if (storage.location !== undefined) {
      result.location = storage.location;
    }
    
    if (storage.photo) {
      result.photo = this.photoMapper.toDomain('', storage.photo);
    }
    
    if (storage.metadata) {
      result.metadata = {
        createdAt: storage.metadata.createdAt instanceof Timestamp 
          ? createISO8601Date(storage.metadata.createdAt.toDate())
          : createISO8601Date(new Date(storage.metadata.createdAt as string)),
        updatedAt: storage.metadata.updatedAt instanceof Timestamp 
          ? createISO8601Date(storage.metadata.updatedAt.toDate()) 
          : createISO8601Date(new Date(storage.metadata.updatedAt as string)),
        version: storage.metadata.version
      };
    }
    
    return result;
  }

  /**
   * Convert partial domain object to partial Firestore data
   */
  partialToStorage(domain: Partial<CaregiverProfile>): Partial<FirestoreCaregiverProfile> {
    const result: Partial<FirestoreCaregiverProfile> = {};
    
    if (domain.name !== undefined) {
      result.name = domain.name;
    }
    
    if (domain.email !== undefined) {
      result.email = domain.email;
    }
    
    if (domain.age !== undefined) {
      result.age = domain.age;
    }
    
    if (domain.location !== undefined) {
      result.location = domain.location;
    }
    
    if (domain.photo) {
      result.photo = this.photoMapper.toStorage(domain.photo);
    }
    
    if (domain.metadata) {
      result.metadata = {
        createdAt: domain.metadata.createdAt 
          ? Timestamp.fromDate(new Date(domain.metadata.createdAt)) 
          : Timestamp.now(),
        updatedAt: domain.metadata.updatedAt 
          ? Timestamp.fromDate(new Date(domain.metadata.updatedAt)) 
          : Timestamp.now(),
        version: domain.metadata.version || 1
      };
    }
    
    return result;
  }
}

// Create singleton instance
export const caregiverStorageMapper = new CaregiverStorageMapper();