/**
 * File: PatientStorageMapper.ts
 * Path: src/infrastructure/firebase/mappers
 */

// src/infrastructure/firebase/mappers/PatientStorageMapper.ts

import { Timestamp } from 'firebase/firestore';
import { 
  IStorageMapper,
  IPartialStorageMapper 
} from '@/api/interfaces/mappers/IStorageMapper';
import type {
  PatientProfile,
  PatientId,
  ISO8601Date,
  PhotoMetadata
} from '@/domain/patient';
import { createPatientId } from '@/domain/patient';
import { createISO8601Date } from '@/domain/shared/DateType';
import type {
  FirestorePatient,
  FirestorePhotoMetadata
} from '@/infrastructure/firebase/types';

/**
 * Mapper for PhotoMetadata ↔ FirestorePhotoMetadata conversion
 */
export class PhotoStorageMapper implements IStorageMapper<PhotoMetadata, FirestorePhotoMetadata> {
  toDomain(_id: string, storage: FirestorePhotoMetadata): PhotoMetadata {
    return {
      url: storage.url,
      path: storage.path,
      uploadedAt: this.timestampToDate(storage.uploadedAt),
      adjustments: storage.adjustments
    };
  }

  toStorage(domain: PhotoMetadata): FirestorePhotoMetadata {
    return {
      url: domain.url,
      path: domain.path,
      uploadedAt: this.dateToTimestamp(domain.uploadedAt),
      adjustments: domain.adjustments
    };
  }

  // Helper methods
  private dateToTimestamp(date: ISO8601Date): Timestamp {
    return Timestamp.fromDate(new Date(date));
  }

  private timestampToDate(timestamp: Timestamp): ISO8601Date {
    return createISO8601Date(timestamp.toDate());
  }
}

/**
 * Mapper for PatientProfile ↔ FirestorePatient conversion
 */
export class PatientStorageMapper implements 
  IStorageMapper<PatientProfile, FirestorePatient, string>,
  IPartialStorageMapper<PatientProfile, FirestorePatient, string> {
  
  private photoMapper = new PhotoStorageMapper();

  /**
   * Convert Firestore patient data to domain PatientProfile
   */
  toDomain(id: string, storage: FirestorePatient): PatientProfile {
    const profile: PatientProfile = {
      id: createPatientId(id),
      name: storage.name,
      dateOfBirth: this.timestampToDate(storage.dateOfBirth),
      intake: {
        date: this.timestampToDate(storage.intake.date),
        initialAssessment: {
          sex: storage.intake.initialAssessment.sex,
          ...(storage.intake.initialAssessment.breed && { breed: storage.intake.initialAssessment.breed }),
          ...(storage.intake.initialAssessment.notes && { notes: storage.intake.initialAssessment.notes })
        }
      },
      status: storage.status,
      metadata: {
        createdAt: this.timestampToDate(storage.metadata.createdAt),
        updatedAt: this.timestampToDate(storage.metadata.updatedAt),
        version: storage.metadata.version
      }
    };

    // Only include discharge if it exists in Firestore data
    if (storage.discharge) {
      profile.discharge = {
        date: this.timestampToDate(storage.discharge.date),
        reason: storage.discharge.reason,
        finalAssessment: storage.discharge.finalAssessment ? {
          notes: storage.discharge.finalAssessment.notes
        } : undefined
      };
    }

    // Only include photo if it exists in Firestore data
    if (storage.photo) {
      profile.photo = this.photoMapper.toDomain('', storage.photo);
    }

    return profile;
  }

  /**
   * Convert domain PatientProfile to Firestore data
   */
  toStorage(domain: PatientProfile): FirestorePatient {
    const data: Partial<FirestorePatient> = {
      name: domain.name,
      dateOfBirth: this.dateToTimestamp(domain.dateOfBirth),
      intake: {
        date: this.dateToTimestamp(domain.intake.date),
        initialAssessment: {
          sex: domain.intake.initialAssessment.sex,
          ...(domain.intake.initialAssessment.breed && { breed: domain.intake.initialAssessment.breed }),
          ...(domain.intake.initialAssessment.notes?.trim() && { notes: domain.intake.initialAssessment.notes.trim() })
        }
      },
      status: domain.status,
      metadata: {
        createdAt: this.dateToTimestamp(domain.metadata.createdAt),
        updatedAt: this.dateToTimestamp(domain.metadata.updatedAt),
        version: domain.metadata.version
      }
    };

    // Handle discharge property explicitly
    if (domain.discharge) {
      data.discharge = {
        date: this.dateToTimestamp(domain.discharge.date),
        reason: domain.discharge.reason
      };
      
      // Only add finalAssessment if notes exist and aren't empty/undefined
      if (domain.discharge.finalAssessment?.notes) {
        data.discharge.finalAssessment = {
          notes: domain.discharge.finalAssessment.notes
        };
      }
    } else if (domain.discharge === undefined && domain.status === 'active') {
      // Explicitly set discharge to null when status is active and discharge is undefined
      // This ensures Firestore removes the discharge field completely
      data.discharge = undefined;
    }

    // Only include photo if it exists
    if (domain.photo) {
      data.photo = this.photoMapper.toStorage(domain.photo);
    }

    return data as FirestorePatient;
  }

  /**
   * Convert partial Firestore data to partial domain object
   */
  partialToDomain(storage: Partial<FirestorePatient>, id?: string): Partial<PatientProfile> {
    const result: Partial<PatientProfile> = {};
    
    if (id) {
      result.id = createPatientId(id);
    }
    
    if (storage.name !== undefined) {
      result.name = storage.name;
    }
    
    if (storage.dateOfBirth) {
      result.dateOfBirth = this.timestampToDate(storage.dateOfBirth);
    }
    
    if (storage.status !== undefined) {
      result.status = storage.status;
    }
    
    if (storage.intake) {
      result.intake = {
        date: storage.intake.date ? this.timestampToDate(storage.intake.date) : undefined,
        initialAssessment: storage.intake.initialAssessment ? {
          sex: storage.intake.initialAssessment.sex,
          ...(storage.intake.initialAssessment.breed && { breed: storage.intake.initialAssessment.breed }),
          ...(storage.intake.initialAssessment.notes && { notes: storage.intake.initialAssessment.notes })
        } : undefined
      } as any; // Type assertion to avoid missing properties
    }
    
    if (storage.photo) {
      result.photo = this.photoMapper.toDomain('', storage.photo);
    }
    
    if (storage.discharge) {
      result.discharge = {
        date: storage.discharge.date ? this.timestampToDate(storage.discharge.date) : undefined,
        reason: storage.discharge.reason,
        ...(storage.discharge.finalAssessment && {
          finalAssessment: {
            notes: storage.discharge.finalAssessment.notes
          }
        })
      } as any; // Type assertion to avoid missing properties
    }
    
    if (storage.metadata) {
      result.metadata = {
        createdAt: storage.metadata.createdAt ? this.timestampToDate(storage.metadata.createdAt) : undefined,
        updatedAt: storage.metadata.updatedAt ? this.timestampToDate(storage.metadata.updatedAt) : undefined,
        version: storage.metadata.version
      } as any; // Type assertion to avoid missing properties
    }
    
    return result;
  }

  /**
   * Convert partial domain object to partial Firestore data
   */
  partialToStorage(domain: Partial<PatientProfile>): Partial<FirestorePatient> {
    const result: Partial<FirestorePatient> = {};
    
    if (domain.name !== undefined) {
      result.name = domain.name;
    }
    
    if (domain.dateOfBirth) {
      result.dateOfBirth = this.dateToTimestamp(domain.dateOfBirth);
    }
    
    if (domain.status !== undefined) {
      result.status = domain.status;
    }
    
    if (domain.intake) {
      result.intake = {
        date: domain.intake.date ? this.dateToTimestamp(domain.intake.date) : undefined,
        initialAssessment: domain.intake.initialAssessment ? {
          sex: domain.intake.initialAssessment.sex,
          ...(domain.intake.initialAssessment.breed && { breed: domain.intake.initialAssessment.breed }),
          ...(domain.intake.initialAssessment.notes && { notes: domain.intake.initialAssessment.notes })
        } : undefined
      } as any; // Type assertion to avoid missing properties
    }
    
    if (domain.photo) {
      result.photo = this.photoMapper.toStorage(domain.photo);
    }
    
    if (domain.discharge) {
      result.discharge = {
        date: domain.discharge.date ? this.dateToTimestamp(domain.discharge.date) : undefined,
        reason: domain.discharge.reason,
        ...(domain.discharge.finalAssessment && {
          finalAssessment: {
            notes: domain.discharge.finalAssessment.notes
          }
        })
      } as any; // Type assertion to avoid missing properties
    }
    
    if (domain.metadata) {
      result.metadata = {
        createdAt: domain.metadata.createdAt ? this.dateToTimestamp(domain.metadata.createdAt) : undefined,
        updatedAt: domain.metadata.updatedAt ? this.dateToTimestamp(domain.metadata.updatedAt) : undefined,
        version: domain.metadata.version
      } as any; // Type assertion to avoid missing properties
    }
    
    return result;
  }

  // Helper methods for working with timestamps and ISO dates
  private dateToTimestamp(date: ISO8601Date): Timestamp {
    return Timestamp.fromDate(new Date(date));
  }

  private timestampToDate(timestamp: Timestamp): ISO8601Date {
    return createISO8601Date(timestamp.toDate());
  }
}

// Create singleton instance
export const patientStorageMapper = new PatientStorageMapper();