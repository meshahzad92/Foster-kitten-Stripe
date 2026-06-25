/**
 * File: PatientUIMapper.ts
 * Path: src/features/patient-records/utils
 */

// src/features/patient-records/utils/PatientUIMapper.ts

import { 
    IUIMapper, 
    IPartialUIMapper, 
    IArrayUIMapper 
  } from '@/api/interfaces/mappers/IUIMapper';
  import type { 
    PatientProfile, 
    PatientId, 
    DischargeReason
  } from '@/domain/patient';
  import { PatientStatus } from '@/domain/patient';
  import type { PhotoMetadata } from '@/domain/photo';
  import { ISO8601Date, createISO8601Date, isISO8601Date } from '@/domain/shared/DateType';
  import { createPatientId } from '@/domain/patient';
  
  // Define UI Types (normally these would be imported from a types file)
  export type UIDateString = string;
  
  export interface PatientProfileUI {
    id: string;
    name: string;
    dateOfBirth: UIDateString;
    intake: {
      date: UIDateString;
      initialAssessment: {
        sex: 'male' | 'female' | 'unknown';
        breed?: string;
        notes?: string;
      };
    };
    status: PatientStatus;
    discharge?: {
      date: UIDateString;
      reason: DischargeReason;
      finalAssessment?: {
        notes?: string;
      };
    };
    photo?: PhotoMetadataUI;
    // UI-specific fields (not in domain model)
    displayName?: string;
    age?: number;
    ageDisplay?: string;
  }
  
  export interface PhotoMetadataUI {
    url: string;
    path: string;
    uploadedAt: UIDateString;
    adjustments?: {
      scale: number;
      position: { x: number; y: number };
    };
  }
  
  /**
   * Mapper for PatientProfile ↔ PatientProfileUI conversion
   */
  export class PatientUIMapper implements 
    IUIMapper<PatientProfile, PatientProfileUI>,
    IPartialUIMapper<PatientProfile, PatientProfileUI>,
    IArrayUIMapper<PatientProfile, PatientProfileUI> {
    
    /**
     * Convert domain PatientProfile to UI representation
     */
    toUI(domain: PatientProfile): PatientProfileUI {
      const ui: PatientProfileUI = {
        id: domain.id,
        name: domain.name,
        dateOfBirth: this.domainDateToUI(domain.dateOfBirth),
        intake: {
          date: this.domainDateToUI(domain.intake.date),
          initialAssessment: {
            sex: domain.intake.initialAssessment.sex,
            breed: domain.intake.initialAssessment.breed,
            notes: domain.intake.initialAssessment.notes
          }
        },
        status: domain.status,
      };
  
      // Optional properties
      if (domain.discharge) {
        ui.discharge = {
          date: this.domainDateToUI(domain.discharge.date),
          reason: domain.discharge.reason,
        };
        
        if (domain.discharge.finalAssessment?.notes) {
          ui.discharge.finalAssessment = {
            notes: domain.discharge.finalAssessment.notes
          };
        }
      }
  
      if (domain.photo) {
        ui.photo = this.photoToUI(domain.photo);
      }
  
      // Calculate UI-specific fields
      ui.displayName = domain.name;
      ui.age = this.calculateAgeInDays(domain.dateOfBirth);
      ui.ageDisplay = this.formatAge(ui.age);
  
      return ui;
    }
  
    /**
     * Convert UI representation to domain PatientProfile
     */
    toDomain(ui: PatientProfileUI): PatientProfile {
      const domain: PatientProfile = {
        id: createPatientId(ui.id),
        name: ui.name,
        dateOfBirth: this.uiDateToDomain(ui.dateOfBirth),
        intake: {
          date: this.uiDateToDomain(ui.intake.date),
          initialAssessment: {
            sex: ui.intake.initialAssessment.sex,
            breed: ui.intake.initialAssessment.breed,
            notes: ui.intake.initialAssessment.notes
          }
        },
        status: ui.status,
        metadata: {
          // Since metadata might not be present in UI, we need to create it
          createdAt: createISO8601Date(new Date().toISOString().split('T')[0]),
          updatedAt: createISO8601Date(new Date().toISOString().split('T')[0]),
          version: 1
        }
      };
  
      // Optional properties
      if (ui.discharge) {
        domain.discharge = {
          date: this.uiDateToDomain(ui.discharge.date),
          reason: ui.discharge.reason,
        };
        
        if (ui.discharge.finalAssessment?.notes) {
          domain.discharge.finalAssessment = {
            notes: ui.discharge.finalAssessment.notes
          };
        }
      }
  
      if (ui.photo) {
        domain.photo = this.photoToDomain(ui.photo);
      }
  
      return domain;
    }
  
    /**
     * Convert partial domain object to partial UI representation
     */
    partialToUI(domain: Partial<PatientProfile>): Partial<PatientProfileUI> {
      const result: Partial<PatientProfileUI> = {};
  
      if (domain.id) {
        result.id = domain.id;
      }
      
      if (domain.name !== undefined) {
        result.name = domain.name;
        // Also set displayName if name is provided
        result.displayName = domain.name;
      }
      
      if (domain.dateOfBirth) {
        result.dateOfBirth = this.domainDateToUI(domain.dateOfBirth);
        // Calculate UI-specific fields if possible
        const age = this.calculateAgeInDays(domain.dateOfBirth);
        result.age = age;
        result.ageDisplay = this.formatAge(age);
      }
      
      if (domain.status !== undefined) {
        result.status = domain.status;
      }
      
      if (domain.intake) {
        const intake: Partial<PatientProfileUI['intake']> = {};
        
        if (domain.intake.date) {
          intake.date = this.domainDateToUI(domain.intake.date);
        }
        
        if (domain.intake.initialAssessment) {
          intake.initialAssessment = {
            sex: domain.intake.initialAssessment.sex,
            breed: domain.intake.initialAssessment.breed,
            notes: domain.intake.initialAssessment.notes
          };
        }
        
        if (Object.keys(intake).length > 0) {
          result.intake = intake as PatientProfileUI['intake'];
        }
      }
      
      if (domain.discharge) {
        const discharge: Partial<PatientProfileUI['discharge']> = {};
        
        if (domain.discharge.date) {
          discharge.date = this.domainDateToUI(domain.discharge.date);
        }
        
        if (domain.discharge.reason) {
          discharge.reason = domain.discharge.reason;
        }
        
        if (domain.discharge.finalAssessment) {
          discharge.finalAssessment = {
            notes: domain.discharge.finalAssessment.notes
          };
        }
        
        if (Object.keys(discharge).length > 0) {
          result.discharge = discharge as PatientProfileUI['discharge'];
        }
      }
      
      if (domain.photo) {
        result.photo = this.photoToUI(domain.photo);
      }
      
      return result;
    }
  
    /**
     * Convert partial UI representation to partial domain object
     */
    partialToDomain(ui: Partial<PatientProfileUI>): Partial<PatientProfile> {
      const result: Partial<PatientProfile> = {};
      
      if (ui.id) {
        result.id = createPatientId(ui.id);
      }
      
      if (ui.name !== undefined) {
        result.name = ui.name;
      }
      
      if (ui.dateOfBirth) {
        result.dateOfBirth = this.uiDateToDomain(ui.dateOfBirth);
      }
      
      if (ui.status !== undefined) {
        result.status = ui.status;
      }
      
      if (ui.intake) {
        const intake: Partial<PatientProfile['intake']> = {};
        
        if (ui.intake.date) {
          intake.date = this.uiDateToDomain(ui.intake.date);
        }
        
        if (ui.intake.initialAssessment) {
          intake.initialAssessment = {
            sex: ui.intake.initialAssessment.sex,
            breed: ui.intake.initialAssessment.breed,
            notes: ui.intake.initialAssessment.notes
          };
        }
        
        if (Object.keys(intake).length > 0) {
          result.intake = intake as PatientProfile['intake'];
        }
      }
      
      if (ui.discharge) {
        const discharge: Partial<PatientProfile['discharge']> = {};
        
        if (ui.discharge.date) {
          discharge.date = this.uiDateToDomain(ui.discharge.date);
        }
        
        if (ui.discharge.reason) {
          discharge.reason = ui.discharge.reason;
        }
        
        if (ui.discharge.finalAssessment) {
          discharge.finalAssessment = {
            notes: ui.discharge.finalAssessment.notes
          };
        }
        
        if (Object.keys(discharge).length > 0) {
          result.discharge = discharge as PatientProfile['discharge'];
        }
      }
      
      if (ui.photo) {
        result.photo = this.photoToDomain(ui.photo);
      }
      
      return result;
    }
  
    /**
     * Convert array of domain objects to UI representations
     */
    arrayToUI(domains: PatientProfile[]): PatientProfileUI[] {
      return domains.map(domain => this.toUI(domain));
    }
  
    /**
     * Convert array of UI representations to domain objects
     */
    arrayToDomain(uis: PatientProfileUI[]): PatientProfile[] {
      return uis.map(ui => this.toDomain(ui));
    }
  
    // Helper methods for PhotoMetadata conversion
    private photoToUI(photo: PhotoMetadata): PhotoMetadataUI {
      return {
        url: photo.url,
        path: photo.path,
        uploadedAt: this.domainDateToUI(photo.uploadedAt),
        adjustments: photo.adjustments
      };
    }
  
    private photoToDomain(photo: PhotoMetadataUI): PhotoMetadata {
      return {
        url: photo.url,
        path: photo.path,
        uploadedAt: this.uiDateToDomain(photo.uploadedAt),
        adjustments: photo.adjustments
      };
    }
  
    // Helper methods for date conversion
    private domainDateToUI(date: ISO8601Date): UIDateString {
      return date as UIDateString; // Both are string types with YYYY-MM-DD format
    }
  
    private uiDateToDomain(date: UIDateString): ISO8601Date {
      // Validate date format
      if (!this.isValidDateString(date)) {
        throw new Error(`Invalid date format: ${date}`);
      }
      return createISO8601Date(date);
    }
  
    // Helper validation method
    private isValidDateString(date: string): boolean {
      return /^\d{4}-\d{2}-\d{2}$/.test(date);
    }
  
    // UI-specific helper methods
    private calculateAgeInDays(dateOfBirth: ISO8601Date): number {
      const birthDate = new Date(dateOfBirth);
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - birthDate.getTime());
      return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    }
  
    private formatAge(ageInDays: number): string {
      if (ageInDays < 7) {
        return `${ageInDays} days`;
      } else if (ageInDays < 30) {
        const weeks = Math.floor(ageInDays / 7);
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
      } else {
        const months = Math.floor(ageInDays / 30);
        return `${months} ${months === 1 ? 'month' : 'months'}`;
      }
    }
  }
  
  // Create singleton instance
  export const patientUIMapper = new PatientUIMapper();