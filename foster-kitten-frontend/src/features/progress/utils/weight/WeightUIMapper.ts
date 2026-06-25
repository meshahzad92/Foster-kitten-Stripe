/**
 * File: WeightUIMapper.ts
 * Path: src/features/progress/utils/weight
 */

// src/features/progress/utils/WeightUIMapper.ts

import { 
    IUIMapper, 
    IPartialUIMapper, 
    IArrayUIMapper 
  } from '@/api/interfaces/mappers/IUIMapper';
  import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
  import type {
    GrowthEntryUI,
    UIDateString
  } from '@/types/core/progress';
  import { ISO8601Date, createISO8601Date, isISO8601Date } from '@/domain/shared/DateType';
  import { PatientId, createPatientId } from '@/domain/patient';
  import { 
    createUTCDate, 
    isValidDateString, 
    dateToString 
  } from '@/utils/dates/dateUtils';
  
  /**
   * Mapper for GrowthEntry ↔ GrowthEntryUI conversion
   */
  export class WeightUIMapper implements
    IUIMapper<GrowthEntry, GrowthEntryUI>,
    IPartialUIMapper<GrowthEntry, GrowthEntryUI>,
    IArrayUIMapper<GrowthEntry, GrowthEntryUI> {
  
    /**
     * Convert domain GrowthEntry to UI representation
     */
    toUI(domain: GrowthEntry): GrowthEntryUI {
      const baseEntry = {
        id: domain.id,
        patientId: domain.patientId,
        date: this.domainDateToUI(domain.date),
        time: domain.time,
        isNew: domain.isNew,
        createdAt: domain.createdAt ? this.domainDateToUI(domain.createdAt) : undefined,
        updatedAt: domain.updatedAt ? this.domainDateToUI(domain.updatedAt) : undefined
      };
  
      return {
        ...baseEntry,
        type: 'growth',
        weight: domain.weight,
        weightUnit: domain.weightUnit,
        growthNotes: domain.growthNotes,
        // UI-specific calculations could be added here
        changePercentage: undefined,
        changeStatus: undefined
      } as GrowthEntryUI;
    }
  
    /**
     * Convert UI representation to domain GrowthEntry
     */
    toDomain(ui: GrowthEntryUI): GrowthEntry {
      const baseEntry = {
        id: ui.id || '',
        patientId: ui.patientId,
        date: this.uiDateToDomain(ui.date),
        time: ui.time,
        isNew: ui.isNew,
        createdAt: ui.createdAt ? this.uiDateToDomain(ui.createdAt) : createISO8601Date(new Date().toISOString().split('T')[0]),
        updatedAt: ui.updatedAt ? this.uiDateToDomain(ui.updatedAt) : createISO8601Date(new Date().toISOString().split('T')[0])
      };
  
      return {
        ...baseEntry,
        type: 'growth',
        weight: ui.weight!, // Assert that weight is not null - service should validate first
        weightUnit: ui.weightUnit,
        growthNotes: ui.growthNotes || ''
      } as GrowthEntry;
    }
  
    /**
     * Convert partial domain GrowthEntry to partial UI representation
     */
    partialToUI(domain: Partial<GrowthEntry>): Partial<GrowthEntryUI> {
      const result: Partial<GrowthEntryUI> = {};
      
      if (domain.id !== undefined) {
        result.id = domain.id;
      }
      
      if (domain.patientId !== undefined) {
        result.patientId = domain.patientId;
      }
      
      if (domain.date !== undefined) {
        result.date = this.domainDateToUI(domain.date);
      }
      
      if (domain.time !== undefined) {
        result.time = domain.time;
      }
      
      if (domain.isNew !== undefined) {
        result.isNew = domain.isNew;
      }
      
      if (domain.createdAt !== undefined) {
        result.createdAt = this.domainDateToUI(domain.createdAt);
      }
      
      if (domain.updatedAt !== undefined) {
        result.updatedAt = this.domainDateToUI(domain.updatedAt);
      }
      
      // Set the type if not already set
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
     * Convert partial UI representation to partial domain GrowthEntry
     */
    partialToDomain(ui: Partial<GrowthEntryUI>): Partial<GrowthEntry> {
      const result: Partial<GrowthEntry> = {};
      
      if (ui.id !== undefined) {
        result.id = ui.id;
      }
      
      if (ui.patientId !== undefined) {
        result.patientId = ui.patientId;
      }
      
      if (ui.date !== undefined) {
        result.date = this.uiDateToDomain(ui.date);
      }
      
      if (ui.time !== undefined) {
        result.time = ui.time;
      }
      
      if (ui.isNew !== undefined) {
        result.isNew = ui.isNew;
      }
      
      if (ui.createdAt !== undefined) {
        result.createdAt = this.uiDateToDomain(ui.createdAt);
      }
      
      if (ui.updatedAt !== undefined) {
        result.updatedAt = this.uiDateToDomain(ui.updatedAt);
      }
      
      // Set the type if not already set
      result.type = 'growth';
      
      if (ui.weight !== undefined && ui.weight !== null) {
        result.weight = ui.weight; // Only set weight if it's a valid number
      }
      
      if (ui.weightUnit !== undefined) {
        result.weightUnit = ui.weightUnit;
      }
      
      if (ui.growthNotes !== undefined) {
        result.growthNotes = ui.growthNotes;
      }
      
      return result;
    }
  
    /**
     * Convert array of domain entries to UI representations
     */
    arrayToUI(domains: GrowthEntry[]): GrowthEntryUI[] {
      return domains.map(domain => this.toUI(domain));
    }
  
    /**
     * Convert array of UI representations to domain entries
     */
    arrayToDomain(uis: GrowthEntryUI[]): GrowthEntry[] {
      return uis.map(ui => this.toDomain(ui));
    }
  
    // Helper methods for date conversion
    private domainDateToUI(date: ISO8601Date): UIDateString {
      return date as UIDateString; // Both are string types with YYYY-MM-DD format
    }
  
    private uiDateToDomain(date: UIDateString): ISO8601Date {
      // Validate date format
      if (!isValidDateString(date)) {
        throw new Error(`Invalid date format: ${date}`);
      }
      return createISO8601Date(date);
    }
  }
  
  // Create singleton instance
  export const weightUIMapper = new WeightUIMapper();