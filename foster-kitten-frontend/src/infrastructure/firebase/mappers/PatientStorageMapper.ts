/**
 * File: PatientStorageMapper.ts
 * Path: src/infrastructure/firebase/mappers
 */

// src/infrastructure/firebase/mappers/PatientStorageMapper.ts

import type { DocumentData, Timestamp } from 'firebase/firestore';
import type { 
  PatientProfile, 
  PhotoMetadata,
  PatientId,
  Sex
} from '@/domain/patient';
import { ISO8601Date } from '@/domain/shared/DateType';
import { createISO8601Date } from '@/domain/shared/DateType';
import { createPatientId } from '@/domain/patient';
import { IStorageMapper } from '@/api/interfaces/mappers/IStorageMapper';

/**
 * Firestore representation of a patient photo
 */
interface FirestorePhoto {
  url: string;
  path: string;
  uploadedAt: Timestamp;
  adjustments?: {
    scale: number;
    position: {
      x: number;
      y: number;
    }
  } | null;
}

/**
 * Interface for patient intake assessment
 */
interface IntakeAssessment {
  sex: Sex;
  breed?: string;
  notes?: string;
}

/**
 * Firestore data structure for patient records
 */
interface FirestorePatient {
  name: string;
  dateOfBirth: Timestamp;
  status: string;
  intake: {
    date: Timestamp;
    initialAssessment: {
      sex: string;
      breed?: string;
      notes?: string;
    }
  };
  discharge?: {
    date: Timestamp;
    reason: string;
    finalAssessment?: {
      notes: string;
    }
  };
  photo?: FirestorePhoto;
  metadata: {
    createdAt: Timestamp;
    updatedAt: Timestamp;
    version: number;
  }
}

/**
 * Maps between domain PatientProfile and Firestore data structure
 */
class PatientStorageMapper implements IStorageMapper<PatientProfile, FirestorePatient> {
  /**
   * Convert Firestore data to domain PatientProfile
   */
  toDomain(id: string, data: DocumentData): PatientProfile {
    // Create basic profile structure
    const profile: PatientProfile = {
      id: createPatientId(id),
      name: data.name,
      dateOfBirth: this.safeConvertToISO8601Date(data.dateOfBirth),
      status: data.status,
      intake: {
        date: this.safeConvertToISO8601Date(data.intake.date),
        initialAssessment: this.mapInitialAssessment(data.intake.initialAssessment)
      },
      metadata: {
        createdAt: this.safeConvertToISO8601Date(data.metadata.createdAt),
        updatedAt: this.safeConvertToISO8601Date(data.metadata.updatedAt),
        version: data.metadata.version
      }
    };
    
    // Add optional discharge data if present
    if (data.discharge) {
      profile.discharge = {
        date: this.safeConvertToISO8601Date(data.discharge.date),
        reason: data.discharge.reason,
      };
      
      // Add optional final assessment if present
      if (data.discharge.finalAssessment) {
        profile.discharge.finalAssessment = {
          notes: data.discharge.finalAssessment.notes || ''
        };
      }
    }
    
    // Add photo if present
    if (data.photo) {
      profile.photo = {
        url: data.photo.url,
        path: data.photo.path,
        uploadedAt: this.safeConvertToISO8601Date(data.photo.uploadedAt),
      };
      
      // Add adjustments if present
      if (data.photo.adjustments) {
        profile.photo.adjustments = {
          scale: data.photo.adjustments.scale,
          position: {
            x: data.photo.adjustments.position.x,
            y: data.photo.adjustments.position.y
          }
        };
      }
    }
    
    return profile;
  }
  
  /**
   * Convert domain PatientProfile to Firestore data
   * Make sure we don't include undefined values that would cause Firestore errors
   */
  toStorage(profile: PatientProfile): FirestorePatient {
    // Create base structure with required fields
    const data: any = {
      name: profile.name,
      dateOfBirth: new Date(profile.dateOfBirth),
      status: profile.status,
      intake: {
        date: new Date(profile.intake.date),
        initialAssessment: this.mapInitialAssessmentToStorage(profile.intake.initialAssessment)
      },
      metadata: {
        createdAt: new Date(profile.metadata.createdAt),
        updatedAt: new Date(profile.metadata.updatedAt),
        version: profile.metadata.version
      }
    };
    
    // Add discharge data if it exists and has required fields
    if (profile.discharge && profile.discharge.date && profile.discharge.reason) {
      data.discharge = {
        date: new Date(profile.discharge.date),
        reason: profile.discharge.reason
      };
      
      // Only add finalAssessment if it exists and has notes
      if (profile.discharge.finalAssessment?.notes) {
        data.discharge.finalAssessment = {
          notes: profile.discharge.finalAssessment.notes
        };
      }
    }
    
    // Add photo if it exists
    if (profile.photo) {
      data.photo = {
        url: profile.photo.url,
        path: profile.photo.path,
        uploadedAt: new Date(profile.photo.uploadedAt)
      };
      
      // Add adjustments if they exist
      if (profile.photo.adjustments) {
        data.photo.adjustments = {
          scale: profile.photo.adjustments.scale,
          position: {
            x: profile.photo.adjustments.position.x,
            y: profile.photo.adjustments.position.y
          }
        };
      }
    }
    
    return data;
  }
  
  /**
   * Map initial assessment from Firestore
   */
  private mapInitialAssessment(data: any): IntakeAssessment {
    return {
      sex: data.sex,
      breed: data.breed || '',
      notes: data.notes || ''
    };
  }
  
  /**
   * Map initial assessment to Firestore, ensuring no undefined values
   */
  private mapInitialAssessmentToStorage(assessment: IntakeAssessment): any {
    const result: any = {
      sex: assessment.sex
    };
    
    if (assessment.breed) {
      result.breed = assessment.breed;
    }
    
    if (assessment.notes) {
      result.notes = assessment.notes;
    }
    
    return result;
  }

  /**
   * Safely convert any date format to ISO8601Date
   * Handles Firestore Timestamp, Date object, ISO string, and other formats
   */
  private safeConvertToISO8601Date(dateValue: unknown): ISO8601Date {
    try {
      if (!dateValue) {
        // Fallback to current date if undefined
        return createISO8601Date(new Date().toISOString().split('T')[0]);
      }
      
      // Handle Timestamp objects
      if (typeof dateValue === 'object' && dateValue !== null && 'toDate' in dateValue && typeof dateValue.toDate === 'function') {
        const dateObj = dateValue.toDate();
        return createISO8601Date(dateObj.toISOString().split('T')[0]);
      }
      
      // Handle Date objects
      if (dateValue instanceof Date) {
        return createISO8601Date(dateValue.toISOString().split('T')[0]);
      }
      
      // Handle string dates (ISO or other formats)
      if (typeof dateValue === 'string') {
        // If it already looks like an ISO date, use it directly
        if (dateValue.match(/^\d{4}-\d{2}-\d{2}$/)) {
          return createISO8601Date(dateValue);
        }
        
        // Otherwise, try to parse it
        const dateObj = new Date(dateValue);
        if (!isNaN(dateObj.getTime())) {
          return createISO8601Date(dateObj.toISOString().split('T')[0]);
        }
      }
      
      // If all else fails, use current date
      return createISO8601Date(new Date().toISOString().split('T')[0]);
    } catch (error) {
      console.error('Error converting to ISO8601Date:', error, dateValue);
      return createISO8601Date(new Date().toISOString().split('T')[0]);
    }
  }
}

export const patientStorageMapper = new PatientStorageMapper();