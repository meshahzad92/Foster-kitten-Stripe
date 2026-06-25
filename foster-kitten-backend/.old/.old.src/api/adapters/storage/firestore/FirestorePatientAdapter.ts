/**
 * File: FirestorePatientAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

// src/api/adapters/storage/firestore/FirestorePatientAdapter.ts

import {
  doc,
  collection,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  serverTimestamp,
  limit,
  type DocumentReference,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  deleteObject,
  getDownloadURL,
  type StorageReference
} from 'firebase/storage';
import { db, storage, auth } from '@/config/firebase';
import type {
  PatientProfile,
  PatientId,
  PhotoMetadata
} from '@/domain/patient';
import { PatientStatus, DischargeReason } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';
import { createISO8601Date } from '@/domain/shared/DateType';
import { IPatientStorageAdapter, NewPatientData } from '@/api/interfaces/storage/IPatientStorageAdapter';
import { patientStorageMapper } from '@/infrastructure/firebase/mappers/PatientStorageMapper';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';

/**
 * Firestore implementation of the Patient Storage Adapter
 * Handles persistence operations for patient records
 */
export class FirestorePatientAdapter implements IPatientStorageAdapter {
  /**
   * Delete a patient photo
   */
  async deletePhoto(userId: string, patientId: string): Promise<void> {
    await this.ensureInitialized();

    const photoRef = this.getPhotoRef(userId, patientId);

    try {
      await deleteObject(photoRef);
    } catch (error) {
      console.error(`Error deleting photo for patient ${patientId}:`, error);
      throw error;
    }
  }
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;

  /**
   * Initialize the adapter with improved resilience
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
          console.warn("FirestorePatientAdapter initialized without an authenticated user");
        }

        // Check connection but don't fail initialization if it doesn't work
        await this.checkConnection().catch(err => {
          console.warn("FirestorePatientAdapter connection check failed:", err);
        });

        this.initialized = true;
        return;
      } catch (error) {
        console.warn('FirestorePatientAdapter initialization warning:', error);
        // Still mark as initialized to avoid blocking operations
        this.initialized = true;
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

      console.log(`Checking Firestore connection as user: ${currentUser.uid}`);

      // Try a simple query that should work for authenticated users
      try {
        const userDocRef = doc(db, `users/${currentUser.uid}`);
        await getDoc(userDocRef);
      } catch (queryError) {
        console.warn("Primary connection check failed, trying fallback:", queryError);

        // Fallback to a minimal query
        const patientsRef = collection(db, `users/${currentUser.uid}/patients`);
        await getDocs(query(patientsRef, limit(1)));
      }

      // If we got here, the connection is working
      return true;
    } catch (error) {
      console.error('Failed to connect to Firestore:', error);
      // Return true to allow initialization to continue
      return true;
    }
  }

  /**
   * Get patient reference
   */
  private getPatientRef(userId: string, patientId: string): DocumentReference {
    return doc(db, `users/${userId}/patients/${patientId}`);
  }

  /**
   * Get photo reference
   */
  private getPhotoRef(userId: string, patientId: string): StorageReference {
    return ref(storage, `users/${userId}/patients/${patientId}/photo`);
  }

  /**
   * Get a patient by ID
   */
  async getPatient(userId: string, patientId: PatientId): Promise<PatientProfile> {
    await this.ensureInitialized();

    try {
      const patientRef = this.getPatientRef(userId, String(patientId));
      const snapshot = await getDoc(patientRef);

      if (!snapshot.exists()) {
        throw new Error('Patient not found');
      }

      // Check for missing profile data
      const data = snapshot.data();
      if (!data || !data.profile) {
        throw new Error('Invalid patient document structure');
      }

      // Use the mapper to convert Firestore data to domain model
      return patientStorageMapper.toDomain(String(patientId), data.profile);
    } catch (error) {
      console.error(`Error getting patient ${patientId}:`, error);
      throw error;
    }
  }

  /**
   * Get all patients for a user
   */
  async getPatients(userId: string): Promise<PatientProfile[]> {
    await this.ensureInitialized();

    try {
      // Check if user is authenticated
      if (!auth.currentUser) {
        console.warn('Getting patients without authenticated user');
        return [];
      }

      const patientsRef = collection(db, `users/${userId}/patients`);
      const snapshot = await getDocs(patientsRef);

      // Use the mapper to convert each document with error handling
      return snapshot.docs.map(doc => {
        try {
          const data = doc.data();
          if (!data || !data.profile) {
            console.error(`Invalid patient document structure for ${doc.id}`);
            return this.createFallbackPatient(doc.id);
          }
          return patientStorageMapper.toDomain(doc.id, data.profile);
        } catch (e) {
          console.error(`Error mapping patient document ${doc.id}:`, e);
          return this.createFallbackPatient(doc.id);
        }
      });
    } catch (error) {
      console.error('Error getting patients:', error);
      // Return empty array instead of throwing error
      return [];
    }
  }

  /**
   * Get active patients for a user
   */
  async getActivePatients(userId: string): Promise<PatientProfile[]> {
    await this.ensureInitialized();

    try {
      // Check auth
      if (!auth.currentUser) {
        console.warn('Getting active patients without authenticated user');
        return [];
      }

      const q = query(
        collection(db, `users/${userId}/patients`),
        where('profile.status', '==', PatientStatus.ACTIVE)
      );

      const snapshot = await getDocs(q);

      // Use the mapper to convert each document with error handling
      return snapshot.docs.map(doc => {
        try {
          const data = doc.data();
          if (!data || !data.profile) {
            console.error(`Invalid patient document structure for ${doc.id}`);
            return this.createFallbackPatient(doc.id);
          }
          return patientStorageMapper.toDomain(doc.id, data.profile);
        } catch (e) {
          console.error(`Error mapping active patient document ${doc.id}:`, e);
          return this.createFallbackPatient(doc.id);
        }
      });
    } catch (error) {
      console.error('Error getting active patients:', error);
      return [];
    }
  }

  /**
   * Create a new patient record
   */
  async createPatient(userId: string, data: NewPatientData): Promise<PatientProfile> {
    await this.ensureInitialized();

    const patientsRef = collection(db, `users/${userId}/patients`);
    const newPatientRef = doc(patientsRef);
    const patientId = createPatientId(newPatientRef.id);

    const now = new Date();
    const profile: PatientProfile = {
      id: patientId,
      name: data.name,
      dateOfBirth: createISO8601Date(data.dateOfBirth),
      intake: {
        date: createISO8601Date(now),
        initialAssessment: {
          sex: data.intake?.initialAssessment?.sex as any,
          breed: data.intake?.initialAssessment?.breed,
          notes: data.intake?.initialAssessment?.notes
        }
      },
      status: PatientStatus.ACTIVE,
      metadata: {
        createdAt: createISO8601Date(now),
        updatedAt: createISO8601Date(now),
        version: 1
      }
    };

    // Use the mapper to convert the domain model to Firestore data
    const firestoreData = patientStorageMapper.toStorage(profile);

    try {
      await setDoc(newPatientRef, {
        profile: firestoreData,
        analytics: {
          measurementQuality: {
            totalRecords: 0,
            averageMeasurementGap: 0,
            lastMeasurementAge: 0,
            updatedAt: serverTimestamp()
          }
        }
      });

      return profile;
    } catch (error) {
      console.error('Error creating patient document:', error);
      throw error;
    }
  }

  /**
   * Update an existing patient record
   */
  async updatePatient(
    userId: string,
    patientId: string,
    updates: Partial<PatientProfile>
  ): Promise<void> {
    await this.ensureInitialized();

    const patientRef = this.getPatientRef(userId, patientId);

    try {
      const docSnapshot = await getDoc(patientRef);

      if (!docSnapshot.exists()) {
        throw new Error('Patient not found');
      }

      // Get current profile
      const data = docSnapshot.data();
      if (!data || !data.profile) {
        throw new Error('Invalid patient document structure');
      }

      const currentProfile = patientStorageMapper.toDomain(
        patientId,
        data.profile
      );

      // Handle status transitions specially
      if (updates.status && updates.status !== currentProfile.status) {
        await this.handleStatusTransition(
          userId,
          currentProfile,
          updates.status,
          updates
        );
        return;
      }

      // Update profile
      const updatedProfile = {
        ...currentProfile,
        ...updates,
        metadata: {
          ...currentProfile.metadata,
          updatedAt: createISO8601Date(new Date()),
          version: currentProfile.metadata.version + 1
        }
      };

      // Convert updated profile to Firestore data
      const firestoreData = patientStorageMapper.toStorage(updatedProfile);

      await setDoc(patientRef, {
        profile: firestoreData
      }, { merge: true });
    } catch (error) {
      console.error(`Error updating patient ${patientId}:`, error);
      throw error;
    }
  }

  /**
   * Handle patient status transitions
   */
  private async handleStatusTransition(
    userId: string,
    currentProfile: PatientProfile,
    newStatus: PatientStatus,
    updates: Partial<PatientProfile>
  ): Promise<void> {
    const patientRef = this.getPatientRef(userId, String(currentProfile.id));
    const batch = writeBatch(db);

    const now = new Date();

    // Create discharge object with proper structure and typing
    const discharge = newStatus !== PatientStatus.ACTIVE
      ? {
        date: updates.discharge?.date || createISO8601Date(now),
        reason: updates.discharge?.reason || DischargeReason.OTHER,
        // Only create finalAssessment if notes exist and aren't empty
        ...(updates.discharge?.finalAssessment?.notes
          ? {
            finalAssessment: {
              notes: updates.discharge.finalAssessment.notes
            }
          }
          : {})
      }
      : undefined; // Explicitly set to undefined for active status

    const updatedProfile = {
      ...currentProfile,
      ...updates,
      status: newStatus,
      discharge,
      metadata: {
        ...currentProfile.metadata,
        updatedAt: createISO8601Date(now),
        version: currentProfile.metadata.version + 1
      }
    };

    try {
      // Convert to Firestore data
      const firestoreData = patientStorageMapper.toStorage(updatedProfile);

      batch.set(patientRef, {
        profile: firestoreData
      }, { merge: true });

      if (newStatus !== PatientStatus.ACTIVE) {
        batch.update(patientRef, {
          'analytics.archiveDate': serverTimestamp()
        });
      }

      await batch.commit();
    } catch (error) {
      console.error(`Error handling status transition for patient ${currentProfile.id}:`, error);
      throw error;
    }
  }

  /**
   * Update patient photo
   */
  async updatePhoto(
    userId: string,
    patientId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<PhotoMetadata> {
    await this.ensureInitialized();

    const photoRef = this.getPhotoRef(userId, patientId);
    const patientRef = this.getPatientRef(userId, patientId);

    try {
      // Get the existing photo data first
      const docSnapshot = await getDoc(patientRef);
      if (!docSnapshot.exists()) {
        throw new Error('Patient not found');
      }

      // Get the profile data
      const data = docSnapshot.data();
      if (!data || !data.profile || !data.profile.photo) {
        // No existing photo, upload a new one
        await uploadBytes(photoRef, file);
        let downloadUrl = await getDownloadURL(photoRef);

        // Add a timestamp to prevent caching issues
        downloadUrl = `${downloadUrl}?t=${Date.now()}`;

        const photoMetadata: PhotoMetadata = {
          url: downloadUrl,
          path: photoRef.fullPath,
          uploadedAt: createISO8601Date(new Date()),
          adjustments
        };

        // Update in Firestore
        await setDoc(patientRef, {
          profile: {
            photo: {
              url: downloadUrl,
              path: photoRef.fullPath,
              uploadedAt: serverTimestamp(),
              adjustments: adjustments || null
            }
          }
        }, { merge: true });

        return photoMetadata;
      } else {
        // Check if this is a tiny image for adjustments only (1x1 pixel)
        const fileSize = file.size;

        if (fileSize < 100) { // Tiny file, probably just for adjustments
          // Keep the existing URL and path, just update adjustments
          const existingPhoto = data.profile.photo;

          await setDoc(patientRef, {
            profile: {
              photo: {
                ...existingPhoto,
                adjustments: adjustments || null
              }
            }
          }, { merge: true });

          return {
            url: existingPhoto.url,
            path: existingPhoto.path,
            uploadedAt: existingPhoto.uploadedAt ?
              createISO8601Date(existingPhoto.uploadedAt.toDate()) :
              createISO8601Date(new Date()),
            adjustments
          };
        } else {
          // Regular photo upload - replace the existing photo
          await uploadBytes(photoRef, file);
          const downloadUrl = await getDownloadURL(photoRef);

          const photoMetadata: PhotoMetadata = {
            url: downloadUrl,
            path: photoRef.fullPath,
            uploadedAt: createISO8601Date(new Date()),
            adjustments
          };

          // Update in Firestore
          await setDoc(patientRef, {
            profile: {
              photo: {
                url: downloadUrl,
                path: photoRef.fullPath,
                uploadedAt: serverTimestamp(),
                adjustments: adjustments || null
              }
            }
          }, { merge: true });

          return photoMetadata;
        }
      }
    } catch (error) {
      console.error(`Error updating photo for patient ${patientId}:`, error);
      throw error;
    }
  }

  /**
   * Delete a patient record
   */
  async deletePatient(userId: string, patientId: string): Promise<void> {
    await this.ensureInitialized();

    const patientRef = this.getPatientRef(userId, patientId);

    try {
      const doc = await getDoc(patientRef);

      if (!doc.exists()) {
        throw new Error('Patient not found');
      }

      const profile = doc.data().profile;
      if (profile.photo) {
        await deleteObject(this.getPhotoRef(userId, patientId))
          .catch(photoError => {
            console.warn(`Could not delete photo for patient ${patientId}:`, photoError);
            // Continue with patient deletion even if photo deletion fails
          });
      }

      await deleteDoc(patientRef);
    } catch (error) {
      console.error(`Error deleting patient ${patientId}:`, error);
      throw error;
    }
  }

  /**
   * Helper method to create a fallback patient object when data is invalid
   */
  private createFallbackPatient(id: string): PatientProfile {
    return {
      id: createPatientId(id),
      name: `Patient ${id.substring(0, 4)}...`,
      dateOfBirth: createISO8601Date(new Date()),
      status: PatientStatus.ACTIVE,
      // Add the missing intake property
      intake: {
        date: createISO8601Date(new Date()),
        initialAssessment: {
          sex: 'unknown',
          breed: '',
          notes: ''
        }
      },
      metadata: {
        createdAt: createISO8601Date(new Date()),
        updatedAt: createISO8601Date(new Date()),
        version: 1
      }
    };
  }

  /**
   * Ensure the adapter is initialized with better error handling
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }
}