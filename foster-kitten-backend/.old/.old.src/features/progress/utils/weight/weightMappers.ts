/**
 * File: weightMappers.ts
 * Path: src/features/progress/utils/weight
 */

// src/features/progress/utils/weightMappers.ts

import type { 
    GrowthEntryUI,
    UIDateString
  } from '@/types/core/progress';
  import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
  import { 
    ISO8601Date, 
    createISO8601Date, 
    isISO8601Date 
  } from '@/domain/shared/DateType';
  import { PatientId, createPatientId } from '@/domain/patient';
  import { 
    createUTCDate, 
    isValidDateString, 
    dateToString 
  } from '@/utils/dates/dateUtils';
  
  // Custom error types for mapping operations
  export class MappingError extends Error {
    constructor(message: string, public field: string) {
      super(message);
      this.name = 'MappingError';
    }
  }
  
  export class DateMappingError extends MappingError {
    constructor(message: string, public invalidDate: string) {
      super(message, 'date');
      this.name = 'DateMappingError';
    }
  }
  
  /**
   * Type guard for UIDateString
   */
  function isUIDateString(value: unknown): value is UIDateString {
    return typeof value === 'string' && isValidDateString(value);
  }
  
  /**
   * Safely converts a domain ISO8601Date to a UI string date
   * @throws {DateMappingError} if the date is invalid
   */
  function domainToUIDate(date: ISO8601Date): UIDateString {
    if (!isISO8601Date(date)) {
      throw new DateMappingError('Invalid ISO8601 date format', date);
    }
    return date as UIDateString;
  }
  
  /**
   * Safely converts a UI string date to a domain ISO8601Date
   * @throws {DateMappingError} if the date is invalid
   */
  function uiToDomainDate(date: string): ISO8601Date {
    if (!isUIDateString(date)) {
      throw new DateMappingError('Invalid UI date format', date);
    }
    
    try {
      const utcDate = createUTCDate(date);
      return createISO8601Date(dateToString(utcDate));
    } catch (error) {
      throw new DateMappingError(
        error instanceof Error ? error.message : 'Failed to convert date',
        date
      );
    }
  }
  
  /**
   * Type guard for PatientId
   */
  function isPatientId(value: unknown): value is PatientId {
    return typeof value === 'string' && value.length > 0;
  }
  
  /**
   * Safely converts a string ID to a domain PatientId
   * @throws {MappingError} if the ID is invalid
   */
  function stringToPatientId(id: string): PatientId {
    try {
      const patientId = createPatientId(id);
      if (!isPatientId(patientId)) {
        throw new Error('Invalid patient ID format');
      }
      return patientId;
    } catch (error) {
      throw new MappingError(
        error instanceof Error ? error.message : 'Invalid patient ID',
        'patientId'
      );
    }
  }
  
  /**
   * Maps a domain GrowthEntry to UI GrowthEntryUI
   * @throws {MappingError} if mapping fails
   */
  export function mapDomainToUI(entry: GrowthEntry): GrowthEntryUI {
    try {
      const baseEntry = {
        id: entry.id,
        patientId: entry.patientId,
        date: domainToUIDate(entry.date),
        time: entry.time,
        isNew: entry.isNew,
        createdAt: entry.createdAt ? domainToUIDate(entry.createdAt) : undefined,
        updatedAt: entry.updatedAt ? domainToUIDate(entry.updatedAt) : undefined
      };
  
      return {
        ...baseEntry,
        type: 'growth',
        weight: entry.weight,
        weightUnit: entry.weightUnit,
        growthNotes: entry.growthNotes
      } as GrowthEntryUI;
    } catch (error) {
      if (error instanceof MappingError) {
        throw error;
      }
      throw new MappingError(
        error instanceof Error ? error.message : 'Failed to map domain entry to UI',
        'entry'
      );
    }
  }
  
  /**
   * Maps a UI GrowthEntryUI to domain GrowthEntry
   * @throws {MappingError} if mapping fails
   */
  export function mapUIToDomain(entry: Partial<GrowthEntryUI>): Partial<GrowthEntry> {
    try {
      if (!entry.patientId) {
        throw new MappingError('Patient ID is required', 'patientId');
      }
  
      const baseEntry = {
        patientId: stringToPatientId(entry.patientId),
        date: entry.date ? uiToDomainDate(entry.date) : undefined,
        time: entry.time,
        isNew: entry.isNew,
        createdAt: entry.createdAt ? uiToDomainDate(entry.createdAt) : undefined,
        updatedAt: entry.updatedAt ? uiToDomainDate(entry.updatedAt) : undefined
      };
  
      return {
        ...baseEntry,
        type: 'growth' as const,
        weight: entry.weight ?? undefined,
        weightUnit: entry.weightUnit || 'oz',
        growthNotes: entry.growthNotes
      };
    } catch (error) {
      if (error instanceof MappingError) {
        throw error;
      }
      throw new MappingError(
        error instanceof Error ? error.message : 'Failed to map UI entry to domain',
        'entry'
      );
    }
  }
  
  /**
   * Maps an array of domain entries to UI entries
   * @throws {MappingError} if mapping fails
   */
  export function mapDomainArrayToUI(entries: GrowthEntry[]): GrowthEntryUI[] {
    const mappedEntries: GrowthEntryUI[] = [];
    const errors: Error[] = [];
  
    entries.forEach((entry, index) => {
      try {
        mappedEntries.push(mapDomainToUI(entry));
      } catch (error) {
        errors.push(
          new MappingError(
            `Failed to map entry at index ${index}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            'entries'
          )
        );
      }
    });
  
    if (errors.length > 0) {
      console.error('Errors occurred while mapping entries:', errors);
    }
  
    return mappedEntries;
  }
  
  /**
   * Export date conversion utilities for use in components
   */
  export const dateConversion = {
    toUI: domainToUIDate,
    toDomain: uiToDomainDate,
    isDomainDate: isISO8601Date,
    isUIDate: isUIDateString
  };
  
  /**
   * Export ID conversion utilities for use in components
   */
  export const idConversion = {
    toUI: (id: PatientId): string => id,
    toDomain: stringToPatientId,
    isPatientId
  };