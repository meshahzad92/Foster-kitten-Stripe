/**
 * File: FirestoreUriAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

// src/api/adapters/storage/firestore/FirestoreUriAdapter.ts

import {
  collection,
  doc,
  query,
  where,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  limit,
  Timestamp,
  type QueryConstraint
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { calculateHighestScore, determineCareRecommendation, isUriEntry, UriEntry } from '@/domain/progress/uri/entry';
import { UriStatistics } from '@/domain/progress/uri/uri.types';
import {
  UriSymptomType,
  UriSeverityScore,
  UriCareRecommendation
} from '@/domain/progress/uri/types';
import type { PatientId } from '@/domain/patient';
import { createISO8601Date, ISO8601Date } from '@/domain/shared/DateType';
import { IUriStorageAdapter } from '@/api/interfaces/storage/IUriStorageAdapter';
import { FirestoreUriEntry } from '@/infrastructure/firebase/types';
import { uriStorageMapper } from '@/infrastructure/firebase/mappers/UriStorageMapper';

/**
 * Firestore implementation of the URI Storage Adapter
 * Handles persistence operations for URI entries
 */
export class FirestoreUriAdapter implements IUriStorageAdapter {
  private initialized = false;

  /**
   * Initialize the adapter
   */
  async initialize(): Promise<void> {
    try {
      if (this.initialized) return;
      await this.checkConnection();
      this.initialized = true;
    } catch (error) {
      throw new Error('Failed to initialize Firestore URI adapter: ' + 
        (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Check connection to Firestore
   */
  async checkConnection(): Promise<boolean> {
    try {
      const testQuery = collection(db, 'users');
      await getDocs(query(testQuery, limit(1)));
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Ensure the adapter is initialized
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  // Helper function to safely get patient ID string
  private getPatientIdString(patientId: PatientId | string): string {
    // If it's a string, return as is
    if (typeof patientId === 'string') {
      return patientId;
    }
    
    // If it's a PatientId object, convert to string safely
    return String(patientId);
  }

  private getProgressCollection(userId: string, patientId: PatientId | string) {
    const patientIdString = this.getPatientIdString(patientId);
    return collection(db, `users/${userId}/patients/${patientIdString}/progress`);
  }

  /**
   * Convert ISO date to Firestore Timestamp
   */
  private dateToTimestamp(date: string): Timestamp {
    return Timestamp.fromDate(new Date(date));
  }

  /**
   * Get all URI entries for a patient
   */
  async getEntries(userId: string, patientId: PatientId | string): Promise<UriEntry[]> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'uri'),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    const snapshot = await getDocs(entriesQuery);

    // Use the specialized mapper to convert Firestore data to domain models
    return snapshot.docs
      .map(doc => uriStorageMapper.toDomain(doc.id, doc.data() as FirestoreUriEntry))
      .filter((entry): entry is UriEntry => entry !== null);
  }

  /**
   * Get entries within a specific date range
   */
  async getEntriesByDateRange(
    userId: string, 
    patientId: PatientId | string, 
    startDate: ISO8601Date, 
    endDate: ISO8601Date
  ): Promise<UriEntry[]> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const startTimestamp = this.dateToTimestamp(startDate);
    const endTimestamp = this.dateToTimestamp(endDate);
    
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'uri'),
      where('date', '>=', startTimestamp),
      where('date', '<=', endTimestamp),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    const snapshot = await getDocs(entriesQuery);

    // Use the specialized mapper to convert Firestore data to domain models
    return snapshot.docs
      .map(doc => uriStorageMapper.toDomain(doc.id, doc.data() as FirestoreUriEntry))
      .filter((entry): entry is UriEntry => entry !== null);
  }

  /**
   * Get the latest URI entry for a patient
   */
  async getLatestEntry(
    userId: string,
    patientId: PatientId | string
  ): Promise<UriEntry | null> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'uri'),
      orderBy('date', 'desc'),
      orderBy('time', 'desc'),
      limit(1)
    );
    
    const snapshot = await getDocs(entriesQuery);

    if (snapshot.empty) {
      return null;
    }

    return uriStorageMapper.toDomain(snapshot.docs[0].id, snapshot.docs[0].data() as FirestoreUriEntry);
  }

  /**
   * Get entries by overall severity score
   */
  async getEntriesByOverallSeverity(
    userId: string,
    patientId: PatientId | string,
    severity: UriSeverityScore
  ): Promise<UriEntry[]> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'uri'),
      where('highestScore', '==', severity),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    const snapshot = await getDocs(entriesQuery);

    return snapshot.docs
      .map(doc => uriStorageMapper.toDomain(doc.id, doc.data() as FirestoreUriEntry))
      .filter((entry): entry is UriEntry => entry !== null);
  }

  /**
   * Get entries by specific symptom type
   * This requires a client-side filter as Firestore cannot query within arrays easily
   */
  async getEntriesBySymptomType(
    userId: string,
    patientId: PatientId | string,
    symptomType: UriSymptomType
  ): Promise<UriEntry[]> {
    await this.ensureInitialized();
    
    // Get all URI entries first
    const allEntries = await this.getEntries(userId, patientId);
    
    // Filter entries that contain the specified symptom type
    return allEntries.filter(entry => 
      entry.symptoms.some(symptom => symptom.symptomType === symptomType)
    );
  }

  /**
   * Get entries by symptom type and severity
   * This requires a client-side filter as Firestore cannot query within arrays easily
   */
  async getEntriesBySymptomSeverity(
    userId: string,
    patientId: PatientId | string,
    symptomType: UriSymptomType,
    severity: UriSeverityScore
  ): Promise<UriEntry[]> {
    await this.ensureInitialized();
    
    // Get all URI entries first
    const allEntries = await this.getEntries(userId, patientId);
    
    // Filter entries that contain the specified symptom type with the specified severity
    return allEntries.filter(entry => 
      entry.symptoms.some(symptom => 
        symptom.symptomType === symptomType && symptom.score === severity
      )
    );
  }

  /**
   * Add a new entry
   */
  async addEntry(
    userId: string, 
    patientId: PatientId | string, 
    entry: Partial<UriEntry>
  ): Promise<UriEntry> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const newDoc = doc(progressRef);
    const now = createISO8601Date(new Date().toISOString().split('T')[0]);
    const patientIdString = this.getPatientIdString(patientId);
    
    // Create the full entry with proper IDs and timestamps
    const completeEntry: Partial<UriEntry> = {
      ...entry,
      id: newDoc.id,
      patientId: patientIdString,
      createdAt: now,
      updatedAt: now,
      isNew: false,
      type: 'uri'
    };
    
    // Calculate highest score if not provided
    if (!completeEntry.highestScore && completeEntry.symptoms) {
      completeEntry.highestScore = calculateHighestScore(completeEntry.symptoms);
    }
    
    // Determine care recommendation if not provided
    if (!completeEntry.careRecommendation && completeEntry.highestScore) {
      completeEntry.careRecommendation = determineCareRecommendation(completeEntry.highestScore);
    }
    
    // Convert to Firestore format using the specialized mapper
    const firestoreData = uriStorageMapper.partialToStorage(completeEntry);
    
    await setDoc(newDoc, firestoreData);
    
    // Return the complete domain entry
    return {
      ...completeEntry,
      date: completeEntry.date || now,
      time: completeEntry.time || new Date().toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      }),
      symptoms: completeEntry.symptoms || [],
      highestScore: completeEntry.highestScore || (1 as UriSeverityScore),
      careRecommendation: completeEntry.careRecommendation || ('monitor' as UriCareRecommendation)
    } as UriEntry;
  }

  /**
   * Update an existing entry
   */
  async updateEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string,
    updates: Partial<UriEntry>
  ): Promise<void> {
    await this.ensureInitialized();
    
    const patientIdString = this.getPatientIdString(patientId);
    const entryRef = doc(db, `users/${userId}/patients/${patientIdString}/progress/${entryId}`);
    
    // Always update the timestamp and isNew flag
    const updatesWithMeta = {
      ...updates,
      updatedAt: createISO8601Date(new Date().toISOString().split('T')[0]),
      isNew: false
    };
    
    // Recalculate highest score and care recommendation if symptoms are updated
    if (updates.symptoms) {
      updatesWithMeta.highestScore = calculateHighestScore(updates.symptoms);
      updatesWithMeta.careRecommendation = determineCareRecommendation(updatesWithMeta.highestScore);
    }
    
    // Convert to Firestore format using the specialized mapper
    const firestoreUpdates = uriStorageMapper.partialToStorage(updatesWithMeta);
    
    await setDoc(entryRef, firestoreUpdates, { merge: true });
  }

  /**
   * Delete an entry
   */
  async deleteEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string
  ): Promise<void> {
    await this.ensureInitialized();
    
    const patientIdString = this.getPatientIdString(patientId);
    const entryRef = doc(db, `users/${userId}/patients/${patientIdString}/progress/${entryId}`);
    await deleteDoc(entryRef);
  }

  /**
   * Subscribe to entries for real-time updates
   */
  subscribeToEntries(
    userId: string,
    patientId: PatientId | string,
    callback: (entries: UriEntry[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    // Ensure initialized (but we can't await in this method)
    if (!this.initialized) {
      this.initialize().catch(error => {
        if (onError) onError(new Error('Failed to initialize adapter: ' + error.message));
      });
    }
    
    const patientIdString = this.getPatientIdString(patientId);
    const progressRef = collection(db, `users/${userId}/patients/${patientIdString}/progress`);
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'uri'),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    // Set up the real-time listener
    const unsubscribe = onSnapshot(
      entriesQuery,
      (snapshot) => {
        try {
          const entries = snapshot.docs
            .map(doc => uriStorageMapper.toDomain(doc.id, doc.data() as FirestoreUriEntry))
            .filter((entry): entry is UriEntry => entry !== null);
          
          callback(entries);
        } catch (error) {
          if (onError) onError(error instanceof Error ? error : new Error(String(error)));
        }
      },
      (error) => {
        if (onError) onError(error);
      }
    );
    
    // Return the unsubscribe function
    return unsubscribe;
  }

  /**
   * Calculate URI statistics for analytics
   */
  async getUriStatistics(
    userId: string,
    patientId: PatientId | string
  ): Promise<UriStatistics> {
    await this.ensureInitialized();
    
    // Get all URI entries
    const entries = await this.getEntries(userId, patientId);
    
    if (entries.length === 0) {
      return {
        count: 0,
        latestEntry: null,
        symptomFrequency: {},
        severityDistribution: {
          1: 0,
          2: 0,
          3: 0,
          4: 0
        },
        requiresVeterinaryCare: false,
        timeframeForCare: null
      };
    }
    
    // Sort by date to find latest
    const sortedEntries = [...entries].sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.time.localeCompare(a.time);
    });
    
    const latestEntry = sortedEntries[0];
    
    // Calculate symptom frequency
    const symptomFrequency: Partial<Record<UriSymptomType, number>> = {};
    
    // Calculate severity distribution
    const severityDistribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0
    } as Record<UriSeverityScore, number>;
    
    // Process all entries
    entries.forEach(entry => {
      // Add to severity distribution
      severityDistribution[entry.highestScore]++;
      
      // Add to symptom frequency
      entry.symptoms.forEach(symptom => {
        if (!symptomFrequency[symptom.symptomType]) {
          symptomFrequency[symptom.symptomType] = 0;
        }
        symptomFrequency[symptom.symptomType]!++;
      });
    });
    
    // Determine if veterinary care is needed based on latest entry
    let requiresVeterinaryCare = false;
    let timeframeForCare: string | null = null;
    
    if (latestEntry.highestScore >= 2) {
      requiresVeterinaryCare = true;
      
      if (latestEntry.highestScore === 4) {
        timeframeForCare = "immediately";
      } else if (latestEntry.highestScore === 3) {
        timeframeForCare = "within 12-24 hours";
      } else if (latestEntry.highestScore === 2) {
        timeframeForCare = "within 1-2 days";
      }
    }
    
    return {
      count: entries.length,
      latestEntry,
      symptomFrequency,
      severityDistribution,
      requiresVeterinaryCare,
      timeframeForCare
    };
  }
}

// Create singleton instance
export const firestoreUriAdapter = new FirestoreUriAdapter();