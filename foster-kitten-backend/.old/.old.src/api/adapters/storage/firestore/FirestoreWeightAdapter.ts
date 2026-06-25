/**
 * File: FirestoreWeightAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

// src/api/adapters/storage/firestore/FirestoreWeightAdapter.ts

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
import type { GrowthEntry, WeightStatistics } from '@/domain/progress/weight/weight.types';
import type { PatientId } from '@/domain/patient';
import { createISO8601Date, ISO8601Date } from '@/domain/shared/DateType';
import { IWeightStorageAdapter } from '@/api/interfaces/storage/IWeightStorageAdapter';
import { FirestoreGrowthEntry } from '@/infrastructure/firebase/types';
import { weightStorageMapper } from '@/infrastructure/firebase/mappers/WeightStorageMapper';

/**
 * Firestore implementation of the Weight Storage Adapter
 * Handles persistence operations for weight/growth entries
 */
export class FirestoreWeightAdapter implements IWeightStorageAdapter {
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
      throw new Error('Failed to initialize Firestore weight adapter: ' + 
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
   * Get all weight entries for a patient
   */
  async getEntries(userId: string, patientId: PatientId | string): Promise<GrowthEntry[]> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'growth'),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    const snapshot = await getDocs(entriesQuery);

    // Use the specialized mapper to convert Firestore data to domain models
    return snapshot.docs
      .map(doc => weightStorageMapper.toDomain(doc.id, doc.data() as FirestoreGrowthEntry))
      .filter((entry): entry is GrowthEntry => entry !== null);
  }

  /**
   * Get entries within a specific date range
   */
  async getEntriesByDateRange(
    userId: string, 
    patientId: PatientId | string, 
    startDate: ISO8601Date, 
    endDate: ISO8601Date
  ): Promise<GrowthEntry[]> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const startTimestamp = this.dateToTimestamp(startDate);
    const endTimestamp = this.dateToTimestamp(endDate);
    
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'growth'),
      where('date', '>=', startTimestamp),
      where('date', '<=', endTimestamp),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    const snapshot = await getDocs(entriesQuery);

    // Use the specialized mapper to convert Firestore data to domain models
    return snapshot.docs
      .map(doc => weightStorageMapper.toDomain(doc.id, doc.data() as FirestoreGrowthEntry))
      .filter((entry): entry is GrowthEntry => entry !== null);
  }

  /**
   * Get the latest weight entry
   */
  async getLatestEntry(userId: string, patientId: PatientId | string): Promise<GrowthEntry | null> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'growth'),
      orderBy('date', 'desc'),
      orderBy('time', 'desc'),
      limit(1)
    );
    
    const snapshot = await getDocs(entriesQuery);

    if (snapshot.empty) {
      return null;
    }

    return weightStorageMapper.toDomain(snapshot.docs[0].id, snapshot.docs[0].data() as FirestoreGrowthEntry);
  }

  /**
   * Add a new entry
   */
  async addEntry(
    userId: string, 
    patientId: PatientId | string, 
    entry: Partial<GrowthEntry>
  ): Promise<GrowthEntry> {
    await this.ensureInitialized();
    
    const progressRef = this.getProgressCollection(userId, patientId);
    const newDoc = doc(progressRef);
    const now = createISO8601Date(new Date().toISOString().split('T')[0]);
    const patientIdString = this.getPatientIdString(patientId);
    
    // Create the full entry with proper IDs and timestamps
    const completeEntry: Partial<GrowthEntry> = {
      ...entry,
      id: newDoc.id,
      patientId: patientIdString,
      createdAt: now,
      updatedAt: now,
      isNew: false,
      type: 'growth'
    };
    
    // Convert to Firestore format using the specialized mapper
    const firestoreData = weightStorageMapper.partialToStorage(completeEntry);
    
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
      weight: completeEntry.weight || 0,
      weightUnit: completeEntry.weightUnit || 'oz'
    } as GrowthEntry;
  }

  /**
   * Update an existing entry
   */
  async updateEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string,
    updates: Partial<GrowthEntry>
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
    
    // Convert to Firestore format using the specialized mapper
    const firestoreUpdates = weightStorageMapper.partialToStorage(updatesWithMeta);
    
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
    callback: (entries: GrowthEntry[]) => void,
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
      where('type', '==', 'growth'),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    // Set up the real-time listener
    const unsubscribe = onSnapshot(
      entriesQuery,
      (snapshot) => {
        try {
          const entries = snapshot.docs
            .map(doc => weightStorageMapper.toDomain(doc.id, doc.data() as FirestoreGrowthEntry))
            .filter((entry): entry is GrowthEntry => entry !== null);
          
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
   * Calculate weight statistics for analytics
   */
  async getWeightStatistics(
    userId: string,
    patientId: PatientId | string
  ): Promise<WeightStatistics> {
    await this.ensureInitialized();
    
    // Get all growth entries
    const entries = await this.getEntries(userId, patientId);
    
    if (entries.length === 0) {
      return {
        count: 0,
        earliest: null,
        latest: null,
        averageGain: null
      };
    }
    
    // Sort by date
    const sortedEntries = [...entries].sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    });
    
    const earliest = sortedEntries[0];
    const latest = sortedEntries[sortedEntries.length - 1];
    
    // Calculate average daily gain
    let averageGain: number | null = null;
    if (entries.length >= 2) {
      const firstDate = new Date(earliest.date);
      const lastDate = new Date(latest.date);
      const daysDiff = (lastDate.getTime() - firstDate.getTime()) / (24 * 60 * 60 * 1000);
      
      if (daysDiff > 0) {
        const weightDiff = latest.weight - earliest.weight;
        averageGain = weightDiff / daysDiff;
      }
    }
    
    return {
      count: entries.length,
      earliest,
      latest,
      averageGain
    };
  }
}

// Create singleton instance
export const firestoreWeightAdapter = new FirestoreWeightAdapter();