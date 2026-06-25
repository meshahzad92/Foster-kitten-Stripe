/**
 * File: UriUIMapper.ts
 * Path: src/features/progress/utils/uri
 */

// src/features/progress/utils/UriUIMapper.ts

import { 
    IUIMapper, 
    IPartialUIMapper, 
    IArrayUIMapper 
  } from '@/api/interfaces/mappers/IUIMapper';
  import type { UriEntry } from '@/domain/progress/uri/entry';
  import type {
    UriEntryUI,
    UriSymptomAssessmentUI,
    UIDateString
  } from '@/types/core/progress';
  import type {
    UriSymptomType,
    UriSeverityScore,
    UriCareRecommendation
  } from '@/domain/progress/uri/types';
  import { ISO8601Date, createISO8601Date, isISO8601Date } from '@/domain/shared/DateType';
  import { PatientId, createPatientId } from '@/domain/patient';
  import { 
    createUTCDate, 
    isValidDateString, 
    dateToString 
  } from '@/utils/dates/dateUtils';
  
  /**
   * Mapper for UriEntry ↔ UriEntryUI conversion
   */
  export class UriUIMapper implements
    IUIMapper<UriEntry, UriEntryUI>,
    IPartialUIMapper<UriEntry, UriEntryUI>,
    IArrayUIMapper<UriEntry, UriEntryUI> {
  
    /**
     * Convert domain UriEntry to UI representation
     */
    toUI(domain: UriEntry): UriEntryUI {
      const baseEntry = {
        id: domain.id,
        patientId: domain.patientId.valueOf(), // Convert PatientId to string for UI
        date: this.domainDateToUI(domain.date),
        time: domain.time,
        isNew: domain.isNew,
        createdAt: domain.createdAt ? this.domainDateToUI(domain.createdAt) : undefined,
        updatedAt: domain.updatedAt ? this.domainDateToUI(domain.updatedAt) : undefined
      };
  
      return {
        ...baseEntry,
        type: 'uri',
        symptoms: domain.symptoms.map(symptom => ({
          symptomType: symptom.symptomType,
          score: symptom.score,
          notes: symptom.notes
        })),
        notes: domain.notes,
        highestScore: domain.highestScore,
        careRecommendation: domain.careRecommendation
      } as UriEntryUI;
    }
  
    /**
     * Convert UI representation to domain UriEntry
     */
    toDomain(ui: UriEntryUI): UriEntry {
      const baseEntry = {
        id: ui.id || '',
        patientId: createPatientId(ui.patientId), // Convert string to PatientId for domain
        date: this.uiDateToDomain(ui.date),
        time: ui.time,
        isNew: ui.isNew,
        createdAt: ui.createdAt ? this.uiDateToDomain(ui.createdAt) : createISO8601Date(new Date().toISOString().split('T')[0]),
        updatedAt: ui.updatedAt ? this.uiDateToDomain(ui.updatedAt) : createISO8601Date(new Date().toISOString().split('T')[0])
      };
  
      return {
        ...baseEntry,
        type: 'uri',
        symptoms: ui.symptoms.map(symptom => ({
          symptomType: symptom.symptomType,
          score: symptom.score,
          notes: symptom.notes
        })),
        notes: ui.notes || '',
        highestScore: ui.highestScore,
        careRecommendation: ui.careRecommendation
      } as UriEntry;
    }
  
    /**
     * Convert partial domain UriEntry to partial UI representation
     */
    partialToUI(domain: Partial<UriEntry>): Partial<UriEntryUI> {
      const result: Partial<UriEntryUI> = {};
      
      if (domain.id !== undefined) {
        result.id = domain.id;
      }
      
      if (domain.patientId !== undefined) {
        result.patientId = domain.patientId.valueOf(); // Convert PatientId to string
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
      result.type = 'uri';
      
      if (domain.symptoms !== undefined) {
        result.symptoms = domain.symptoms.map(symptom => ({
          symptomType: symptom.symptomType,
          score: symptom.score,
          notes: symptom.notes
        }));
      }
      
      if (domain.notes !== undefined) {
        result.notes = domain.notes;
      }
      
      if (domain.highestScore !== undefined) {
        result.highestScore = domain.highestScore;
      }
      
      if (domain.careRecommendation !== undefined) {
        result.careRecommendation = domain.careRecommendation;
      }
      
      return result;
    }
  
    /**
     * Convert partial UI representation to partial domain UriEntry
     */
    partialToDomain(ui: Partial<UriEntryUI>): Partial<UriEntry> {
      const result: Partial<UriEntry> = {};
      
      if (ui.id !== undefined) {
        result.id = ui.id;
      }
      
      if (ui.patientId !== undefined) {
        result.patientId = createPatientId(ui.patientId); // Convert string to PatientId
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
      result.type = 'uri';
      
      if (ui.symptoms !== undefined) {
        result.symptoms = ui.symptoms.map(symptom => ({
          symptomType: symptom.symptomType,
          score: symptom.score,
          notes: symptom.notes
        }));
      }
      
      if (ui.notes !== undefined) {
        result.notes = ui.notes;
      }
      
      if (ui.highestScore !== undefined) {
        result.highestScore = ui.highestScore;
      }
      
      if (ui.careRecommendation !== undefined) {
        result.careRecommendation = ui.careRecommendation;
      }
      
      return result;
    }
  
    /**
     * Convert array of domain entries to UI representations
     */
    arrayToUI(domains: UriEntry[]): UriEntryUI[] {
      return domains.map(domain => this.toUI(domain));
    }
  
    /**
     * Convert array of UI representations to domain entries
     */
    arrayToDomain(uis: UriEntryUI[]): UriEntry[] {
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
  export const uriUIMapper = new UriUIMapper();