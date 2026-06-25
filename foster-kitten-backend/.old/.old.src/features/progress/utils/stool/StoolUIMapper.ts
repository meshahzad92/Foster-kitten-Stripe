/**
 * File: StoolUIMapper.ts
 * Path: src/features/progress/utils/stool
 */

// src/features/progress/utils/StoolUIMapper.ts

import { 
    IUIMapper, 
    IPartialUIMapper, 
    IArrayUIMapper 
  } from '@/api/interfaces/mappers/IUIMapper';
  import type { StoolEntry } from '@/domain/progress/stool/stool.types';
  import type {
    StoolEntryUI,
    UIDateString
  } from '@/types/core/progress';
  import type {
    StoolConsistencyScore,
    StoolColor,
    StoolQuantity
  } from '@/domain/progress/stool/types';
  import { ISO8601Date, createISO8601Date, isISO8601Date } from '@/domain/shared/DateType';
  import { PatientId, createPatientId } from '@/domain/patient';
  import { 
    createUTCDate, 
    isValidDateString, 
    dateToString 
  } from '@/utils/dates/dateUtils';
  
  /**
   * Extended partial StoolEntryUI that includes UI calculation fields
   */
  interface ExtendedPartialStoolEntryUI extends Partial<StoolEntryUI> {
    colorName?: string;
    consistencyText?: string;
  }
  
  /**
   * Mapper for StoolEntry ↔ StoolEntryUI conversion
   */
  export class StoolUIMapper implements
    IUIMapper<StoolEntry, StoolEntryUI>,
    IPartialUIMapper<StoolEntry, StoolEntryUI>,
    IArrayUIMapper<StoolEntry, StoolEntryUI> {
  
    /**
     * Convert domain StoolEntry to UI representation
     */
    toUI(domain: StoolEntry): StoolEntryUI {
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
        type: 'stool',
        consistency: domain.consistency,
        color: domain.color,
        quantity: domain.quantity,
        observations: domain.observations,
        // UI-specific fields 
        colorName: this.getColorName(domain.color),
        consistencyText: this.getConsistencyText(domain.consistency)
      } as StoolEntryUI;
    }
  
    /**
     * Convert UI representation to domain StoolEntry
     */
    toDomain(ui: StoolEntryUI): StoolEntry {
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
        type: 'stool',
        consistency: ui.consistency,
        color: ui.color,
        quantity: ui.quantity,
        observations: ui.observations || ''
      } as StoolEntry;
    }
  
    /**
     * Convert partial domain StoolEntry to partial UI representation
     */
    partialToUI(domain: Partial<StoolEntry>): Partial<StoolEntryUI> {
      const result: ExtendedPartialStoolEntryUI = {};
      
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
      result.type = 'stool';
      
      if (domain.consistency !== undefined) {
        result.consistency = domain.consistency;
        result.consistencyText = this.getConsistencyText(domain.consistency);
      }
      
      if (domain.color !== undefined) {
        result.color = domain.color;
        result.colorName = this.getColorName(domain.color);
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
     * Convert partial UI representation to partial domain StoolEntry
     */
    partialToDomain(ui: Partial<StoolEntryUI>): Partial<StoolEntry> {
      const result: Partial<StoolEntry> = {};
      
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
      result.type = 'stool';
      
      if (ui.consistency !== undefined) {
        result.consistency = ui.consistency;
      }
      
      if (ui.color !== undefined) {
        result.color = ui.color;
      }
      
      if (ui.quantity !== undefined) {
        result.quantity = ui.quantity;
      }
      
      if (ui.observations !== undefined) {
        result.observations = ui.observations;
      }
      
      return result;
    }
  
    /**
     * Convert array of domain entries to UI representations
     */
    arrayToUI(domains: StoolEntry[]): StoolEntryUI[] {
      return domains.map(domain => this.toUI(domain));
    }
  
    /**
     * Convert array of UI representations to domain entries
     */
    arrayToDomain(uis: StoolEntryUI[]): StoolEntry[] {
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
  
    // UI helper methods
    private getColorName(color: StoolColor): string {
      const colorMap: Record<StoolColor, string> = {
        'brown': 'Brown',
        'mucous': 'Mucous',
        'bloody_red': 'Bloody/Red',
        'black': 'Black',
        'orange': 'Orange',
        'yellow': 'Yellow',
        'green': 'Green',
        'gray': 'Gray',
        'white': 'White'
      };
      return colorMap[color] || 'Unknown';
    }
  
    private getConsistencyText(consistency: StoolConsistencyScore): string {
      const consistencyMap: Record<StoolConsistencyScore, string> = {
        1: 'Hard and Dry',
        2: 'Firm but Pliable',
        3: 'Well-Formed',
        4: 'Moist',
        5: 'Very Moist',
        6: 'Soft with No Shape',
        7: 'Liquid'
      };
      return consistencyMap[consistency] || 'Unknown';
    }
  }
  
  // Create singleton instance
  export const stoolUIMapper = new StoolUIMapper();