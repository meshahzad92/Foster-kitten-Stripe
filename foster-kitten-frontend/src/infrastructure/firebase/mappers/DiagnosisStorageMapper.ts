/**
 * File: DiagnosisStorageMapper.ts
 * Path: src/infrastructure/firebase/mappers
 */

import { Timestamp } from 'firebase/firestore';
import { 
  IStorageMapper,
  IPartialStorageMapper 
} from '@/api/interfaces/mappers/IStorageMapper';
import type {
  Diagnosis,
  DiagnosisId,
  Symptom,
  Medication,
  TreatmentProtocol,
  DiagnosisCategory,
  DiagnosisStatus,
  DiagnosisSeverity
} from '@/domain/diagnosis';
import { createDiagnosisId } from '@/domain/diagnosis';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import { PatientId, createPatientId } from '@/domain/patient';

/**
 * Firestore representation of a Diagnosis document
 */
export interface FirestoreDiagnosis {
  patientId: string;
  name: string;
  category: string;
  status: string;
  severity: string;
  diagnosisDate: Timestamp;
  resolutionDate?: Timestamp;
  symptoms: Symptom[];
  possibleCauses?: string[];
  medications?: Medication[];
  treatmentProtocol?: TreatmentProtocol | null; // Updated to allow null
  notes?: string;
  veterinarianName?: string;
  metadata: {
    createdAt: Timestamp;
    updatedAt: Timestamp;
    version: number;
  };
}

/**
 * Mapper for Diagnosis ↔ FirestoreDiagnosis conversion
 */
export class DiagnosisStorageMapper implements 
  IStorageMapper<Diagnosis, FirestoreDiagnosis, string>,
  IPartialStorageMapper<Diagnosis, FirestoreDiagnosis, string> {
  
  /**
   * Convert Firestore diagnosis data to domain Diagnosis
   */
  toDomain(id: string, storage: FirestoreDiagnosis): Diagnosis {
    return {
      id: createDiagnosisId(id),
      patientId: createPatientId(storage.patientId),
      name: storage.name,
      category: storage.category as DiagnosisCategory,
      status: storage.status as DiagnosisStatus,
      severity: storage.severity as DiagnosisSeverity,
      diagnosisDate: this.timestampToDate(storage.diagnosisDate),
      resolutionDate: storage.resolutionDate ? this.timestampToDate(storage.resolutionDate) : undefined,
      symptoms: storage.symptoms,
      possibleCauses: storage.possibleCauses || [],
      medications: storage.medications || [],
      treatmentProtocol: storage.treatmentProtocol === null ? undefined : storage.treatmentProtocol,
      notes: storage.notes,
      veterinarianName: storage.veterinarianName,
      metadata: {
        createdAt: this.timestampToDate(storage.metadata.createdAt),
        updatedAt: this.timestampToDate(storage.metadata.updatedAt),
        version: storage.metadata.version
      }
    };
  }

  /**
   * Convert domain Diagnosis to Firestore data
   */
  toStorage(domain: Diagnosis): FirestoreDiagnosis {
    return {
      patientId: domain.patientId.toString(),
      name: domain.name,
      category: domain.category,
      status: domain.status,
      severity: domain.severity,
      diagnosisDate: this.dateToTimestamp(domain.diagnosisDate),
      resolutionDate: domain.resolutionDate ? this.dateToTimestamp(domain.resolutionDate) : undefined,
      symptoms: domain.symptoms,
      possibleCauses: domain.possibleCauses,
      medications: domain.medications,
      treatmentProtocol: domain.treatmentProtocol || null, // Set to null if undefined
      notes: domain.notes,
      veterinarianName: domain.veterinarianName,
      metadata: {
        createdAt: this.dateToTimestamp(domain.metadata.createdAt),
        updatedAt: this.dateToTimestamp(domain.metadata.updatedAt),
        version: domain.metadata.version
      }
    };
  }

  /**
   * Convert partial Firestore data to partial domain object
   */
  partialToDomain(storage: Partial<FirestoreDiagnosis>, id?: string): Partial<Diagnosis> {
    const result: Partial<Diagnosis> = {};
    
    if (id) {
      result.id = createDiagnosisId(id);
    }
    
    if (storage.patientId !== undefined) {
      result.patientId = createPatientId(storage.patientId);
    }
    
    if (storage.name !== undefined) {
      result.name = storage.name;
    }
    
    if (storage.category !== undefined) {
      result.category = storage.category as DiagnosisCategory;
    }
    
    if (storage.status !== undefined) {
      result.status = storage.status as DiagnosisStatus;
    }
    
    if (storage.severity !== undefined) {
      result.severity = storage.severity as DiagnosisSeverity;
    }
    
    if (storage.diagnosisDate) {
      result.diagnosisDate = this.timestampToDate(storage.diagnosisDate);
    }
    
    if (storage.resolutionDate) {
      result.resolutionDate = this.timestampToDate(storage.resolutionDate);
    }
    
    if (storage.symptoms) {
      result.symptoms = storage.symptoms;
    }
    
    if (storage.possibleCauses) {
      result.possibleCauses = storage.possibleCauses;
    }
    
    if (storage.medications) {
      result.medications = storage.medications;
    }
    
    if (storage.treatmentProtocol) {
      result.treatmentProtocol = storage.treatmentProtocol;
    }
    
    if (storage.notes !== undefined) {
      result.notes = storage.notes;
    }
    
    if (storage.veterinarianName !== undefined) {
      result.veterinarianName = storage.veterinarianName;
    }
    
    if (storage.metadata) {
      result.metadata = {
        createdAt: storage.metadata.createdAt ? this.timestampToDate(storage.metadata.createdAt) : undefined,
        updatedAt: storage.metadata.updatedAt ? this.timestampToDate(storage.metadata.updatedAt) : undefined,
        version: storage.metadata.version
      } as any;
    }
    
    return result;
  }

  /**
   * Convert partial domain object to partial Firestore data
   */
  partialToStorage(domain: Partial<Diagnosis>): Partial<FirestoreDiagnosis> {
    const result: Partial<FirestoreDiagnosis> = {};
    
    if (domain.patientId !== undefined) {
      result.patientId = domain.patientId.toString();
    }
    
    if (domain.name !== undefined) {
      result.name = domain.name;
    }
    
    if (domain.category !== undefined) {
      result.category = domain.category;
    }
    
    if (domain.status !== undefined) {
      result.status = domain.status;
    }
    
    if (domain.severity !== undefined) {
      result.severity = domain.severity;
    }
    
    if (domain.diagnosisDate) {
      result.diagnosisDate = this.dateToTimestamp(domain.diagnosisDate);
    }
    
    if (domain.resolutionDate) {
      result.resolutionDate = this.dateToTimestamp(domain.resolutionDate);
    }
    
    if (domain.symptoms) {
      result.symptoms = domain.symptoms;
    }
    
    if (domain.possibleCauses) {
      result.possibleCauses = domain.possibleCauses;
    }
    
    if (domain.medications) {
      result.medications = domain.medications;
    }
    
    if (domain.treatmentProtocol) {
      result.treatmentProtocol = domain.treatmentProtocol;
    }
    
    if (domain.notes !== undefined) {
      result.notes = domain.notes;
    }
    
    if (domain.veterinarianName !== undefined) {
      result.veterinarianName = domain.veterinarianName;
    }
    
    if (domain.metadata) {
      result.metadata = {
        createdAt: domain.metadata.createdAt ? this.dateToTimestamp(domain.metadata.createdAt) : undefined,
        updatedAt: domain.metadata.updatedAt ? this.dateToTimestamp(domain.metadata.updatedAt) : undefined,
        version: domain.metadata.version
      } as any;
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
export const diagnosisStorageMapper = new DiagnosisStorageMapper();