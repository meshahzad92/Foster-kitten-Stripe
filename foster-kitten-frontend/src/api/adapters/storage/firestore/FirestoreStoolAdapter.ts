/**
 * File: FirestoreStoolAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

// src/api/adapters/storage/firestore/FirestoreStoolAdapter.ts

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
import { db, auth } from '@/config/firebase';
import type { StoolEntry, StoolStatistics } from '@/domain/progress/stool/stool.types';
import type { PatientId } from '@/domain/patient';
import { createISO8601Date, ISO8601Date } from '@/domain/shared/DateType';
import { IStoolStorageAdapter } from '@/api/interfaces/storage/IStoolStorageAdapter';
import { FirestoreStoolEntry } from '@/infrastructure/firebase/types';
import { stoolStorageMapper } from '@/infrastructure/firebase/mappers/StoolStorageMapper';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import { 
  FirestoreErrorHandler, 
  FirestoreOperationType, 
  FirestoreAdapterError,
  FirestoreErrorCode
} from './utils/FirestoreErrorHandler';
import type {
  StoolConsistencyScore,
  StoolColor,
  StoolQuantity
} from '@/domain/progress/stool/types';

/**
 * Firestore implementation of the Stool Storage Adapter
 * Handles persistence operations for stool entries
 */
export class FirestoreStoolAdapter implements IStoolStorageAdapter {
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;
  private readonly adapterId = 'stool';

  /**
   * Check if the adapter has been initialized
   * @returns true if initialized, false otherwise
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Initialize the adapter
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = (async () => {
      try {
        // Ensure Firebase and auth are ready
        await firebaseServiceManager.waitForFirebase();

        // Check if the user is authenticated
        const currentUser = auth.currentUser;
        if (!currentUser) {
          console.warn("FirestoreStoolAdapter initialized without an authenticated user");
        }

        // Check connection but don't fail initialization if it doesn't work
        await this.checkConnection().catch(err => {
          console.warn("FirestoreStoolAdapter connection check failed:", err);
        });

        this.initialized = true;
      } catch (error) {
        const enhancedError = FirestoreErrorHandler.initializationError(error, this.adapterId);
        FirestoreErrorHandler.logError(enhancedError);
        throw enhancedError;
      } finally {
        // Clear initialization promise to allow future attempts
        this.initializationPromise = null;
      }
    })();

    return this.initializationPromise;
  }

  /**
   * Check connection to Firestore
   */
  async checkConnection(): Promise<boolean> {
    try {
      // First check if the user is authenticated
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.log("Cannot check Firestore connection: User not authenticated");
        // Return true anyway to allow initialization to continue
        return true;
      }

      const testQuery = collection(db, 'users');
      await getDocs(query(testQuery, limit(1)));
      return true;
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.CONNECT,
        'users',
        { adapterId: this.adapterId }
      );
      FirestoreErrorHandler.logError(enhancedError);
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
   * Get all stool entries for a patient
   */
  async getEntries(userId: string, patientId: PatientId | string): Promise<StoolEntry[]> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress`;
      const progressRef = this.getProgressCollection(userId, patientId);
      
      const entriesQuery = query(
        progressRef,
        where('type', '==', 'stool'),
        orderBy('date', 'desc'),
        orderBy('time', 'desc')
      );
      
      const snapshot = await getDocs(entriesQuery);

      // Use the specialized mapper to convert Firestore data to domain models
      return snapshot.docs
        .map(doc => stoolStorageMapper.toDomain(doc.id, doc.data() as FirestoreStoolEntry))
        .filter((entry): entry is StoolEntry => entry !== null);
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientIdString}/progress`,
        { userId, patientId: patientIdString, recordType: 'stool' }
      );
      FirestoreErrorHandler.logError(enhancedError);
      // Return empty array to improve resilience
      return [];
    }
  }

  /**
   * Get entries within a specific date range
   */
  async getEntriesByDateRange(
    userId: string, 
    patientId: PatientId | string, 
    startDate: ISO8601Date, 
    endDate: ISO8601Date
  ): Promise<StoolEntry[]> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress`;
      const progressRef = this.getProgressCollection(userId, patientId);
      
      const startTimestamp = this.dateToTimestamp(startDate);
      const endTimestamp = this.dateToTimestamp(endDate);
      
      const entriesQuery = query(
        progressRef,
        where('type', '==', 'stool'),
        where('date', '>=', startTimestamp),
        where('date', '<=', endTimestamp),
        orderBy('date', 'desc'),
        orderBy('time', 'desc')
      );
      
      const snapshot = await getDocs(entriesQuery);

      // Use the specialized mapper to convert Firestore data to domain models
      return snapshot.docs
        .map(doc => stoolStorageMapper.toDomain(doc.id, doc.data() as FirestoreStoolEntry))
        .filter((entry): entry is StoolEntry => entry !== null);
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientIdString}/progress`,
        { 
          userId, 
          patientId: patientIdString, 
          recordType: 'stool',
          startDate,
          endDate
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      // Return empty array to improve resilience
      return [];
    }
  }

  /**
   * Get the latest stool entry for a patient
   */
  async getLatestEntry(
    userId: string,
    patientId: PatientId | string
  ): Promise<StoolEntry | null> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress`;
      const progressRef = this.getProgressCollection(userId, patientId);
      
      const entriesQuery = query(
        progressRef,
        where('type', '==', 'stool'),
        orderBy('date', 'desc'),
        orderBy('time', 'desc'),
        limit(1)
      );
      
      const snapshot = await getDocs(entriesQuery);

      if (snapshot.empty) {
        return null;
      }

      return stoolStorageMapper.toDomain(snapshot.docs[0].id, snapshot.docs[0].data() as FirestoreStoolEntry);
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientIdString}/progress`,
        { 
          userId, 
          patientId: patientIdString, 
          recordType: 'stool',
          limit: 1
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      return null;
    }
  }

  /**
   * Get entries by consistency score
   */
  async getEntriesByConsistency(
    userId: string,
    patientId: PatientId | string,
    consistency: StoolConsistencyScore
  ): Promise<StoolEntry[]> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress`;
      const progressRef = this.getProgressCollection(userId, patientId);
      
      const entriesQuery = query(
        progressRef,
        where('type', '==', 'stool'),
        where('consistency', '==', consistency),
        orderBy('date', 'desc'),
        orderBy('time', 'desc')
      );
      
      const snapshot = await getDocs(entriesQuery);

      return snapshot.docs
        .map(doc => stoolStorageMapper.toDomain(doc.id, doc.data() as FirestoreStoolEntry))
        .filter((entry): entry is StoolEntry => entry !== null);
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientIdString}/progress`,
        { 
          userId, 
          patientId: patientIdString, 
          recordType: 'stool',
          consistency
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      return [];
    }
  }

  /**
   * Get entries by stool color
   */
  async getEntriesByColor(
    userId: string,
    patientId: PatientId | string,
    color: StoolColor
  ): Promise<StoolEntry[]> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress`;
      const progressRef = this.getProgressCollection(userId, patientId);
      
      const entriesQuery = query(
        progressRef,
        where('type', '==', 'stool'),
        where('color', '==', color),
        orderBy('date', 'desc'),
        orderBy('time', 'desc')
      );
      
      const snapshot = await getDocs(entriesQuery);

      return snapshot.docs
        .map(doc => stoolStorageMapper.toDomain(doc.id, doc.data() as FirestoreStoolEntry))
        .filter((entry): entry is StoolEntry => entry !== null);
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientIdString}/progress`,
        { 
          userId, 
          patientId: patientIdString, 
          recordType: 'stool',
          color
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      return [];
    }
  }

  /**
   * Add a new entry
   */
  async addEntry(
    userId: string, 
    patientId: PatientId | string, 
    entry: Partial<StoolEntry>
  ): Promise<StoolEntry> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress`;
      const progressRef = this.getProgressCollection(userId, patientId);
      
      const newDoc = doc(progressRef);
      const now = createISO8601Date(new Date().toISOString().split('T')[0]);
      
      // Create the full entry with proper IDs and timestamps
      const completeEntry: Partial<StoolEntry> = {
        ...entry,
        id: newDoc.id,
        patientId: patientIdString,
        createdAt: now,
        updatedAt: now,
        isNew: false,
        type: 'stool'
      };
      
      // Convert to Firestore format using the specialized mapper
      const firestoreData = stoolStorageMapper.partialToStorage(completeEntry);
      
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
        consistency: completeEntry.consistency || 3,
        color: completeEntry.color || 'brown',
        quantity: completeEntry.quantity || 'small',
        observations: completeEntry.observations || ''
      } as StoolEntry;
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        `users/${userId}/patients/${patientIdString}/progress`,
        { 
          userId, 
          patientId: patientIdString, 
          recordType: 'stool',
          entry
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Update an existing entry
   */
  async updateEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string,
    updates: Partial<StoolEntry>
  ): Promise<void> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress/${entryId}`;
      const entryRef = doc(db, path);
      
      // Always update the timestamp and isNew flag
      const updatesWithMeta = {
        ...updates,
        updatedAt: createISO8601Date(new Date().toISOString().split('T')[0]),
        isNew: false
      };
      
      // Convert to Firestore format using the specialized mapper
      const firestoreUpdates = stoolStorageMapper.partialToStorage(updatesWithMeta);
      
      await setDoc(entryRef, firestoreUpdates, { merge: true });
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        `users/${userId}/patients/${patientIdString}/progress/${entryId}`,
        { 
          userId, 
          patientId: patientIdString, 
          entryId,
          recordType: 'stool',
          updates
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Delete an entry
   */
  async deleteEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string
  ): Promise<void> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      const path = `users/${userId}/patients/${patientIdString}/progress/${entryId}`;
      const entryRef = doc(db, path);
      
      await deleteDoc(entryRef);
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.DELETE,
        `users/${userId}/patients/${patientIdString}/progress/${entryId}`,
        { 
          userId, 
          patientId: patientIdString, 
          entryId,
          recordType: 'stool'
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Subscribe to entries for real-time updates
   */
  subscribeToEntries(
    userId: string,
    patientId: PatientId | string,
    callback: (entries: StoolEntry[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    // Ensure initialized (but we can't await in this method)
    if (!this.initialized) {
      this.initialize().catch(error => {
        const enhancedError = FirestoreErrorHandler.initializationError(
          error, 
          this.adapterId
        );
        FirestoreErrorHandler.logError(enhancedError);
        if (onError) onError(enhancedError);
      });
    }
    
    const patientIdString = this.getPatientIdString(patientId);
    const progressRef = collection(db, `users/${userId}/patients/${patientIdString}/progress`);
    const entriesQuery = query(
      progressRef,
      where('type', '==', 'stool'),
      orderBy('date', 'desc'),
      orderBy('time', 'desc')
    );
    
    // Set up the real-time listener
    const unsubscribe = onSnapshot(
      entriesQuery,
      (snapshot) => {
        try {
          const entries = snapshot.docs
            .map(doc => stoolStorageMapper.toDomain(doc.id, doc.data() as FirestoreStoolEntry))
            .filter((entry): entry is StoolEntry => entry !== null);
          
          callback(entries);
        } catch (error) {
          const enhancedError = FirestoreErrorHandler.handleError(
            error,
            FirestoreOperationType.LISTEN,
            `users/${userId}/patients/${patientIdString}/progress`,
            { 
              userId, 
              patientId: patientIdString, 
              recordType: 'stool'
            }
          );
          FirestoreErrorHandler.logError(enhancedError);
          if (onError) onError(enhancedError);
        }
      },
      (error) => {
        const enhancedError = FirestoreErrorHandler.handleError(
          error,
          FirestoreOperationType.LISTEN,
          `users/${userId}/patients/${patientIdString}/progress`,
          { 
            userId, 
            patientId: patientIdString, 
            recordType: 'stool'
          }
        );
        FirestoreErrorHandler.logError(enhancedError);
        if (onError) onError(enhancedError);
      }
    );
    
    // Return the unsubscribe function
    return unsubscribe;
  }

  /**
   * Calculate stool statistics for analytics
   */
  async getStoolStatistics(
    userId: string,
    patientId: PatientId | string
  ): Promise<StoolStatistics> {
    try {
      await this.ensureInitialized();
      
      const patientIdString = this.getPatientIdString(patientId);
      
      // Get all stool entries
      const entries = await this.getEntries(userId, patientId);
      
      if (entries.length === 0) {
        return {
          count: 0,
          consistencyDistribution: {} as Record<StoolConsistencyScore, number>,
          colorDistribution: {} as Record<StoolColor, number>,
          latest: null
        };
      }
      
      // Sort by date to find latest
      const sortedEntries = [...entries].sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return b.time.localeCompare(a.time);
      });
      
      const latest = sortedEntries[0];
      
      // Calculate distributions
      const consistencyDistribution: Record<StoolConsistencyScore, number> = {} as Record<StoolConsistencyScore, number>;
      const colorDistribution: Record<StoolColor, number> = {} as Record<StoolColor, number>;
      
      // Initialize all possible values to zero
      for (let i = 1; i <= 7; i++) {
        consistencyDistribution[i as StoolConsistencyScore] = 0;
      }
      
      const possibleColors: StoolColor[] = [
        'brown', 'mucous', 'bloody_red', 'black', 'orange', 
        'yellow', 'green', 'gray', 'white'
      ];
      
      possibleColors.forEach(color => {
        colorDistribution[color] = 0;
      });
      
      // Count occurrences
      entries.forEach(entry => {
        consistencyDistribution[entry.consistency]++;
        colorDistribution[entry.color]++;
      });
      
      return {
        count: entries.length,
        consistencyDistribution,
        colorDistribution,
        latest
      };
    } catch (error) {
      const patientIdString = this.getPatientIdString(patientId);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.READ,
        `users/${userId}/patients/${patientIdString}/progress`,
        { 
          userId, 
          patientId: patientIdString, 
          recordType: 'stool',
          operation: 'getStoolStatistics'
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      
      // Return a default empty statistics object
      return {
        count: 0,
        consistencyDistribution: {} as Record<StoolConsistencyScore, number>,
        colorDistribution: {} as Record<StoolColor, number>,
        latest: null
      };
    }
  }
}

// Create singleton instance
export const firestoreStoolAdapter = new FirestoreStoolAdapter();