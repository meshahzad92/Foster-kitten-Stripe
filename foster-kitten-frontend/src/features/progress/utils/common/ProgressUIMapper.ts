/**
 * File: ProgressUIMapper.ts
 * Path: src/features/progress/utils/common
 */

// src/features/progress/utils/ProgressUIMapper.ts

import { 
    IUIMapper, 
    IPartialUIMapper, 
    IArrayUIMapper 
  } from '@/api/interfaces/mappers/IUIMapper';

import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';

type ProgressEntry = GrowthEntry | StoolEntry;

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
  
  // UI model types 
  export type UIDateString = string;
  
  export interface ProgressEntryUI {
    id?: string;
    patientId: string;
    date: UIDateString;
    time: string;
    isNew: boolean;
    type: 'growth' | 'stool';
    createdAt?: UIDateString;
    updatedAt?: UIDateString;
  }
  
  export interface GrowthEntryUI extends ProgressEntryUI {
    type: 'growth';
    weight: number | null;
    weightUnit: 'oz' | 'g';
    growthNotes?: string;
    // UI-specific fields
    changePercentage?: number;
    changeStatus?: 'increase' | 'decrease' | 'same' | 'first';
  }
  
  export interface StoolEntryUI extends ProgressEntryUI {
    type: 'stool';
    consistency: StoolConsistencyScore;
    color: StoolColor;
    quantity: StoolQuantity;
    observations?: string;
    // UI-specific fields
    colorName?: string;
    consistencyText?: string;
  }
  
  /**
   * Mapper for ProgressEntry ↔ ProgressEntryUI conversion
   */
  export class ProgressUIMapper implements
    IUIMapper<ProgressEntry, ProgressEntryUI>,
    IPartialUIMapper<ProgressEntry, ProgressEntryUI>,
    IArrayUIMapper<ProgressEntry, ProgressEntryUI> {
  
    /**
     * Convert domain ProgressEntry to UI representation
     */
    toUI(domain: ProgressEntry): ProgressEntryUI {
      const baseEntry = {
        id: domain.id,
        patientId: domain.patientId,
        date: this.domainDateToUI(domain.date),
        time: domain.time,
        isNew: domain.isNew,
        createdAt: domain.createdAt ? this.domainDateToUI(domain.createdAt) : undefined,
        updatedAt: domain.updatedAt ? this.domainDateToUI(domain.updatedAt) : undefined
      };
  
      if (domain.type === 'growth') {
        const growthEntry = domain as GrowthEntry;
        return {
          ...baseEntry,
          type: 'growth',
          weight: growthEntry.weight,
          weightUnit: growthEntry.weightUnit,
          growthNotes: growthEntry.growthNotes,
          // UI-specific calculations could be added here
          changePercentage: undefined,
          changeStatus: undefined
        } as GrowthEntryUI;
      } else {
        const stoolEntry = domain as StoolEntry;
        return {
          ...baseEntry,
          type: 'stool',
          consistency: stoolEntry.consistency,
          color: stoolEntry.color,
          quantity: stoolEntry.quantity,
          observations: stoolEntry.observations,
          // UI-specific fields 
          colorName: this.getColorName(stoolEntry.color),
          consistencyText: this.getConsistencyText(stoolEntry.consistency)
        } as StoolEntryUI;
      }
    }
  
    /**
     * Convert UI representation to domain ProgressEntry
     */
    toDomain(ui: ProgressEntryUI): ProgressEntry {
      const baseEntry = {
        id: ui.id || '',
        patientId: ui.patientId,
        date: this.uiDateToDomain(ui.date),
        time: ui.time,
        isNew: ui.isNew,
        createdAt: ui.createdAt ? this.uiDateToDomain(ui.createdAt) : createISO8601Date(new Date().toISOString().split('T')[0]),
        updatedAt: ui.updatedAt ? this.uiDateToDomain(ui.updatedAt) : createISO8601Date(new Date().toISOString().split('T')[0])
      };
  
      if (ui.type === 'growth') {
        const growthUI = ui as GrowthEntryUI;
        return {
          ...baseEntry,
          type: 'growth',
          weight: growthUI.weight || 0,
          weightUnit: growthUI.weightUnit,
          growthNotes: growthUI.growthNotes || ''
        } as GrowthEntry;
      } else {
        const stoolUI = ui as StoolEntryUI;
        return {
          ...baseEntry,
          type: 'stool',
          consistency: stoolUI.consistency,
          color: stoolUI.color,
          quantity: stoolUI.quantity,
          observations: stoolUI.observations || ''
        } as StoolEntry;
      }
    }
  
    /**
     * Convert partial domain ProgressEntry to partial UI representation
     */
    partialToUI(domain: Partial<ProgressEntry>): Partial<ProgressEntryUI> {
      const result: Partial<ProgressEntryUI> = {};
      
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
      
      if (domain.type !== undefined) {
        result.type = domain.type;
        
        if (domain.type === 'growth') {
          const growthDomain = domain as Partial<GrowthEntry>;
          if (growthDomain.weight !== undefined) {
            (result as Partial<GrowthEntryUI>).weight = growthDomain.weight;
          }
          
          if (growthDomain.weightUnit !== undefined) {
            (result as Partial<GrowthEntryUI>).weightUnit = growthDomain.weightUnit;
          }
          
          if (growthDomain.growthNotes !== undefined) {
            (result as Partial<GrowthEntryUI>).growthNotes = growthDomain.growthNotes;
          }
        } else if (domain.type === 'stool') {
          const stoolDomain = domain as Partial<StoolEntry>;
          if (stoolDomain.consistency !== undefined) {
            (result as Partial<StoolEntryUI>).consistency = stoolDomain.consistency;
            (result as Partial<StoolEntryUI>).consistencyText = this.getConsistencyText(stoolDomain.consistency);
          }
          
          if (stoolDomain.color !== undefined) {
            (result as Partial<StoolEntryUI>).color = stoolDomain.color;
            (result as Partial<StoolEntryUI>).colorName = this.getColorName(stoolDomain.color);
          }
          
          if (stoolDomain.quantity !== undefined) {
            (result as Partial<StoolEntryUI>).quantity = stoolDomain.quantity;
          }
          
          if (stoolDomain.observations !== undefined) {
            (result as Partial<StoolEntryUI>).observations = stoolDomain.observations;
          }
        }
      }
      
      return result;
    }
  
    /**
     * Convert partial UI representation to partial domain ProgressEntry
     */
    partialToDomain(ui: Partial<ProgressEntryUI>): Partial<ProgressEntry> {
      const result: Partial<ProgressEntry> = {};
      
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
      
      if (ui.type !== undefined) {
        result.type = ui.type;
        
        if (ui.type === 'growth') {
          const growthUI = ui as Partial<GrowthEntryUI>;
          if (growthUI.weight !== undefined && growthUI.weight !== null) {
            (result as Partial<GrowthEntry>).weight = growthUI.weight;
          }
          
          if (growthUI.weightUnit !== undefined) {
            (result as Partial<GrowthEntry>).weightUnit = growthUI.weightUnit;
          }
          
          if (growthUI.growthNotes !== undefined) {
            (result as Partial<GrowthEntry>).growthNotes = growthUI.growthNotes;
          }
        } else if (ui.type === 'stool') {
          const stoolUI = ui as Partial<StoolEntryUI>;
          if (stoolUI.consistency !== undefined) {
            (result as Partial<StoolEntry>).consistency = stoolUI.consistency;
          }
          
          if (stoolUI.color !== undefined) {
            (result as Partial<StoolEntry>).color = stoolUI.color;
          }
          
          if (stoolUI.quantity !== undefined) {
            (result as Partial<StoolEntry>).quantity = stoolUI.quantity;
          }
          
          if (stoolUI.observations !== undefined) {
            (result as Partial<StoolEntry>).observations = stoolUI.observations;
          }
        }
      }
      
      return result;
    }
  
    /**
     * Convert array of domain entries to UI representations
     */
    arrayToUI(domains: ProgressEntry[]): ProgressEntryUI[] {
      return domains.map(domain => this.toUI(domain));
    }
  
    /**
     * Convert array of UI representations to domain entries
     */
    arrayToDomain(uis: ProgressEntryUI[]): ProgressEntry[] {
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
  export const progressUIMapper = new ProgressUIMapper();