/**
 * File: CaregiverUIMapper.ts
 * Path: src/features/caregiver/utils
 */

// src/features/caregiver/utils/CaregiverUIMapper.ts

import { 
    IUIMapper, 
    IPartialUIMapper, 
    IArrayUIMapper 
  } from '@/api/interfaces/mappers/IUIMapper';
  import type { 
    CaregiverProfile, 
    CaregiverId
  } from '@/domain/caregiver';
  import { createCaregiverId } from '@/domain/caregiver';
  import type { PhotoMetadata } from '@/domain/photo';
  import { ISO8601Date, createISO8601Date, isISO8601Date } from '@/domain/shared/DateType';
  
  // Define UI Types 
  export type UIDateString = string;
  
  export interface CaregiverProfileUI {
    id: string;
    name: string;
    email: string;
    age?: number;
    location?: {
      city?: string;
      state?: string;
    };
    photo?: PhotoMetadataUI;
    createdAt?: UIDateString;
    updatedAt?: UIDateString;
    // UI-specific fields
    displayName?: string;
    role?: string;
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
   * Mapper for CaregiverProfile ↔ CaregiverProfileUI conversion
   */
  export class CaregiverUIMapper implements 
    IUIMapper<CaregiverProfile, CaregiverProfileUI>,
    IPartialUIMapper<CaregiverProfile, CaregiverProfileUI>,
    IArrayUIMapper<CaregiverProfile, CaregiverProfileUI> {
    
    /**
     * Convert domain CaregiverProfile to UI representation
     */
    toUI(domain: CaregiverProfile): CaregiverProfileUI {
      const ui: CaregiverProfileUI = {
        id: domain.id,
        name: domain.name,
        email: domain.email,
        createdAt: this.domainDateToUI(domain.metadata.createdAt),
        updatedAt: this.domainDateToUI(domain.metadata.updatedAt)
      };
  
      // Optional properties
      if (domain.age !== undefined) {
        ui.age = domain.age;
      }
  
      if (domain.location) {
        ui.location = {
          city: domain.location.city,
          state: domain.location.state
        };
      }
  
      if (domain.photo) {
        ui.photo = this.photoToUI(domain.photo);
      }
  
      // UI-specific fields
      ui.displayName = domain.name;
      ui.role = 'Caregiver'; // Default role for now
  
      return ui;
    }
  
    /**
     * Convert UI representation to domain CaregiverProfile
     */
    toDomain(ui: CaregiverProfileUI): CaregiverProfile {
      const domain: CaregiverProfile = {
        id: createCaregiverId(ui.id),
        name: ui.name,
        email: ui.email,
        metadata: {
          createdAt: ui.createdAt ? this.uiDateToDomain(ui.createdAt) : createISO8601Date(new Date().toISOString().split('T')[0]),
          updatedAt: ui.updatedAt ? this.uiDateToDomain(ui.updatedAt) : createISO8601Date(new Date().toISOString().split('T')[0]),
          version: 1
        }
      };
  
      // Optional properties
      if (ui.age !== undefined) {
        domain.age = ui.age;
      }
  
      if (ui.location) {
        domain.location = {
          city: ui.location.city,
          state: ui.location.state
        };
      }
  
      if (ui.photo) {
        domain.photo = this.photoToDomain(ui.photo);
      }
  
      return domain;
    }
  
    /**
     * Convert partial domain object to partial UI representation
     */
    partialToUI(domain: Partial<CaregiverProfile>): Partial<CaregiverProfileUI> {
      const result: Partial<CaregiverProfileUI> = {};
  
      if (domain.id) {
        result.id = domain.id;
      }
      
      if (domain.name !== undefined) {
        result.name = domain.name;
        result.displayName = domain.name;
      }
      
      if (domain.email !== undefined) {
        result.email = domain.email;
      }
      
      if (domain.age !== undefined) {
        result.age = domain.age;
      }
      
      if (domain.location) {
        result.location = {
          city: domain.location.city,
          state: domain.location.state
        };
      }
      
      if (domain.photo) {
        result.photo = this.photoToUI(domain.photo);
      }
      
      if (domain.metadata) {
        if (domain.metadata.createdAt) {
          result.createdAt = this.domainDateToUI(domain.metadata.createdAt);
        }
        
        if (domain.metadata.updatedAt) {
          result.updatedAt = this.domainDateToUI(domain.metadata.updatedAt);
        }
      }
      
      return result;
    }
  
    /**
     * Convert partial UI representation to partial domain object
     */
    partialToDomain(ui: Partial<CaregiverProfileUI>): Partial<CaregiverProfile> {
      const result: Partial<CaregiverProfile> = {};
      
      if (ui.id) {
        result.id = createCaregiverId(ui.id);
      }
      
      if (ui.name !== undefined) {
        result.name = ui.name;
      }
      
      if (ui.email !== undefined) {
        result.email = ui.email;
      }
      
      if (ui.age !== undefined) {
        result.age = ui.age;
      }
      
      if (ui.location) {
        result.location = {
          city: ui.location.city,
          state: ui.location.state
        };
      }
      
      if (ui.photo) {
        result.photo = this.photoToDomain(ui.photo);
      }
      
      if (ui.createdAt || ui.updatedAt) {
        result.metadata = {
          createdAt: ui.createdAt ? this.uiDateToDomain(ui.createdAt) : createISO8601Date(new Date().toISOString().split('T')[0]),
          updatedAt: ui.updatedAt ? this.uiDateToDomain(ui.updatedAt) : createISO8601Date(new Date().toISOString().split('T')[0]),
          version: 1
        };
        
        if (ui.createdAt) {
          result.metadata.createdAt = this.uiDateToDomain(ui.createdAt);
        }
        
        if (ui.updatedAt) {
          result.metadata.updatedAt = this.uiDateToDomain(ui.updatedAt);
        }
      }
      
      return result;
    }
  
    /**
     * Convert array of domain objects to UI representations
     */
    arrayToUI(domains: CaregiverProfile[]): CaregiverProfileUI[] {
      return domains.map(domain => this.toUI(domain));
    }
  
    /**
     * Convert array of UI representations to domain objects
     */
    arrayToDomain(uis: CaregiverProfileUI[]): CaregiverProfile[] {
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
  }
  
  // Create singleton instance
  export const caregiverUIMapper = new CaregiverUIMapper();