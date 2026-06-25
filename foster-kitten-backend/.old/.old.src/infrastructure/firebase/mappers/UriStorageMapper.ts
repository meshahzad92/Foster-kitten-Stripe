/**
 * File: UriStorageMapper.ts
 * Path: src/infrastructure/firebase/mappers
 */

// src/infrastructure/firebase/mappers/UriStorageMapper.ts

import { 
    IStorageMapper, 
    IPartialStorageMapper 
  } from '@/api/interfaces/mappers/IStorageMapper';
  import { calculateHighestScore, determineCareRecommendation, isUriEntry, UriEntry } from '@/domain/progress/uri/entry';
  import {
    UriSymptomAssessment,
    UriSymptomType,
    UriSeverityScore,
    UriCareRecommendation
  } from '@/domain/progress/uri/types';
  import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
  import { createPatientId } from '@/domain/patient';
  import { Timestamp } from 'firebase/firestore';
  import {
    FirestoreUriEntry,
    FirestoreUriSymptomAssessment
  } from '@/infrastructure/firebase/types';
  
  /**
   * Mapper for converting between domain URI entries and Firestore documents
   */
  export class UriStorageMapper implements 
    IStorageMapper<UriEntry, FirestoreUriEntry>,
    IPartialStorageMapper<UriEntry, FirestoreUriEntry> {
  
    /**
     * Convert a Firestore document to a domain URI entry
     */
    toDomain(id: string, storage: FirestoreUriEntry): UriEntry {
      // Convert symptoms from Firestore to domain
      const symptoms = storage.symptoms.map(symptom => ({
        symptomType: symptom.symptomType as UriSymptomType,
        score: symptom.score as UriSeverityScore,
        notes: symptom.notes
      }));
  
      // Create and return the domain entry
      return {
        id: id,
        patientId: createPatientId(storage.patientId),
        type: 'uri',
        date: this.timestampToIsoDate(storage.date),
        time: storage.time,
        isNew: storage.isNew,
        symptoms,
        notes: storage.notes,
        highestScore: storage.highestScore as UriSeverityScore,
        careRecommendation: storage.careRecommendation as UriCareRecommendation,
        createdAt: this.timestampToIsoDate(storage.createdAt),
        updatedAt: this.timestampToIsoDate(storage.updatedAt)
      };
    }
  
    /**
     * Convert a domain URI entry to a Firestore document
     */
    toStorage(domain: UriEntry): FirestoreUriEntry {
      // Convert symptoms from domain to Firestore
      const symptoms = domain.symptoms.map(symptom => ({
        symptomType: symptom.symptomType,
        score: symptom.score,
        notes: symptom.notes
      }));
      
      // Calculate the highest score if not provided
      const highestScore = domain.highestScore || calculateHighestScore(domain.symptoms);
      
      // Determine care recommendation if not provided
      const careRecommendation = domain.careRecommendation || 
        determineCareRecommendation(highestScore);
      
      // Create and return the Firestore document
      return {
        type: 'uri',
        patientId: domain.patientId.valueOf(),
        date: this.isoDateToTimestamp(domain.date),
        time: domain.time,
        isNew: domain.isNew,
        symptoms,
        notes: domain.notes,
        highestScore,
        careRecommendation,
        createdAt: this.isoDateToTimestamp(domain.createdAt),
        updatedAt: this.isoDateToTimestamp(domain.updatedAt)
      };
    }
  
    /**
     * Convert a partial domain URI entry to a partial Firestore document
     */
    partialToStorage(domain: Partial<UriEntry>): Partial<FirestoreUriEntry> {
      const result: Partial<FirestoreUriEntry> = {};
      
      if (domain.patientId !== undefined) {
        result.patientId = domain.patientId.valueOf();
      }
      
      if (domain.type !== undefined) {
        result.type = domain.type;
      }
      
      if (domain.date !== undefined) {
        result.date = this.isoDateToTimestamp(domain.date);
      }
      
      if (domain.time !== undefined) {
        result.time = domain.time;
      }
      
      if (domain.isNew !== undefined) {
        result.isNew = domain.isNew;
      }
      
      if (domain.symptoms !== undefined) {
        result.symptoms = domain.symptoms.map(symptom => ({
          symptomType: symptom.symptomType,
          score: symptom.score,
          notes: symptom.notes
        }));
        
        // Update highest score and care recommendation when symptoms are updated
        const highestScore = calculateHighestScore(domain.symptoms);
        result.highestScore = highestScore;
        result.careRecommendation = determineCareRecommendation(highestScore);
      }
      
      if (domain.notes !== undefined) {
        result.notes = domain.notes;
      }
      
      if (domain.highestScore !== undefined) {
        result.highestScore = domain.highestScore;
        
        // Update care recommendation based on highest score if not provided
        if (domain.careRecommendation === undefined) {
          result.careRecommendation = determineCareRecommendation(domain.highestScore);
        }
      }
      
      if (domain.careRecommendation !== undefined) {
        result.careRecommendation = domain.careRecommendation;
      }
      
      if (domain.createdAt !== undefined) {
        result.createdAt = this.isoDateToTimestamp(domain.createdAt);
      }
      
      if (domain.updatedAt !== undefined) {
        result.updatedAt = this.isoDateToTimestamp(domain.updatedAt);
      }
      
      return result;
    }
  
    /**
     * Convert a partial Firestore document to a partial domain URI entry
     */
    partialToDomain(storage: Partial<FirestoreUriEntry>, id?: string): Partial<UriEntry> {
      const result: Partial<UriEntry> = {};
      
      // Use provided ID for the entry
      if (id !== undefined) {
        result.id = id;
      }
      
      if (storage.patientId !== undefined) {
        result.patientId = createPatientId(storage.patientId);
      }
      
      if (storage.type !== undefined) {
        result.type = storage.type;
      }
      
      if (storage.date !== undefined) {
        result.date = this.timestampToIsoDate(storage.date);
      }
      
      if (storage.time !== undefined) {
        result.time = storage.time;
      }
      
      if (storage.isNew !== undefined) {
        result.isNew = storage.isNew;
      }
      
      if (storage.symptoms !== undefined) {
        result.symptoms = storage.symptoms.map(symptom => ({
          symptomType: symptom.symptomType as UriSymptomType,
          score: symptom.score as UriSeverityScore,
          notes: symptom.notes
        }));
      }
      
      if (storage.notes !== undefined) {
        result.notes = storage.notes;
      }
      
      if (storage.highestScore !== undefined) {
        result.highestScore = storage.highestScore as UriSeverityScore;
      }
      
      if (storage.careRecommendation !== undefined) {
        result.careRecommendation = storage.careRecommendation as UriCareRecommendation;
      }
      
      if (storage.createdAt !== undefined) {
        result.createdAt = this.timestampToIsoDate(storage.createdAt);
      }
      
      if (storage.updatedAt !== undefined) {
        result.updatedAt = this.timestampToIsoDate(storage.updatedAt);
      }
      
      return result;
    }
  
    /**
     * Convert an ISO8601Date to a Firestore Timestamp
     */
    private isoDateToTimestamp(date: ISO8601Date): Timestamp {
      return Timestamp.fromDate(new Date(date));
    }
  
    /**
     * Convert a Firestore Timestamp to an ISO8601Date
     */
    private timestampToIsoDate(timestamp: Timestamp): ISO8601Date {
      const date = timestamp.toDate();
      return createISO8601Date(date.toISOString().split('T')[0]);
    }
  }
  
  // Create and export singleton instance
  export const uriStorageMapper = new UriStorageMapper();