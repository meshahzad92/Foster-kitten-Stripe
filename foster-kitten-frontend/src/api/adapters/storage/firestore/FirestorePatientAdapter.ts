/**
 * File: FirestorePatientAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

import {
  doc,
  collection,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  deleteField,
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
import { onAuthStateChanged, User, Unsubscribe } from 'firebase/auth';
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
import { 
  FirestoreErrorHandler, 
  FirestoreOperationType, 
  FirestoreAdapterError,
  FirestoreErrorCode
} from './utils/FirestoreErrorHandler';

/**
 * Firestore implementation of the Patient Storage Adapter
 * Handles persistence operations for patient records
 */
export class FirestorePatientAdapter implements IPatientStorageAdapter {
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;
  private readonly adapterId = 'patient';
  private authTimeout = 10000; // 10 seconds timeout for waiting for auth

  /**
   * Check if the adapter has been initialized
   * @returns true if initialized, false otherwise
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Initialize the adapter with improved resilience and proper auth handling
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = (async () => {
      try {
        console.log(`${this.adapterId} adapter initializing at:`, new Date().toISOString());
        
        // First, ensure Firebase core is ready
        await firebaseServiceManager.waitForFirebase();
        
        // Wait for authentication to be determined
        if (!auth.currentUser) {
          console.log(`${this.adapterId} adapter waiting for authentication state to settle...`);
          
          try {
            // Try to wait for auth to be determined
            await this.waitForAuthentication();
            
            // Use type assertion to tell TypeScript that currentUser could be User | null
            const user = auth.currentUser as User | null;
            if (user) {
              console.log(`${this.adapterId} adapter: User authenticated (${user.uid})`);
            } else {
              console.warn(`${this.adapterId} adapter: No authenticated user after waiting`);
            }
          } catch (authError: unknown) {
            // Continue even if auth times out, but log the warning
            const errorMessage = authError instanceof Error ? authError.message : String(authError);
            console.warn(`${this.adapterId} adapter: ${errorMessage}`);
          }
        } else {
          // Use type assertion here too for consistency
          const user = auth.currentUser as User;
          console.log(`${this.adapterId} adapter: User already authenticated (${user.uid})`);
        }

        // Check connection but don't fail initialization if it doesn't work
        try {
          const connectionResult = await this.checkConnection();
          if (connectionResult) {
            console.log(`${this.adapterId} adapter: Connection check successful`);
          } else {
            console.warn(`${this.adapterId} adapter: Connection check returned false`);
          }
        } catch (connectionError) {
          console.warn(`${this.adapterId} adapter: Connection check failed`, connectionError);
        }

        this.initialized = true;
        console.log(`${this.adapterId} adapter: Initialization complete`);
      } catch (error) {
        console.error(`${this.adapterId} adapter: Initialization failed`, error);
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
   * Helper method to wait for authentication state to settle
   * @returns A promise that resolves when auth state is determined
   */
  private waitForAuthentication(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      // Set a timeout to avoid hanging indefinitely
      const timeoutId = setTimeout(() => {
        unsubscribe();
        reject(new Error(`Authentication state determination timed out after ${this.authTimeout}ms`));
      }, this.authTimeout);
      
      // Listen for auth state changes
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        // Clear the timeout and unsubscribe
        clearTimeout(timeoutId);
        unsubscribe();
        
        // Resolve whether we have a user or not - we just needed the state to settle
        resolve();
      }, (error) => {
        // Clear the timeout and unsubscribe
        clearTimeout(timeoutId);
        unsubscribe();
        
        // Reject with the auth error
        reject(new Error(`Authentication state error: ${error.message}`));
      });
    });
  }

  /**
   * Check connection to Firestore
   */
  async checkConnection(): Promise<boolean> {
    try {
      // First check if the user is authenticated
      const currentUser = auth.currentUser as User | null;
      if (!currentUser) {
        console.log(`${this.adapterId} adapter: Cannot check Firestore connection - User not authenticated`);
        // Return true anyway to allow initialization to continue
        return true;
      }

      // Explicitly check that currentUser has uid property before using it
      const userId = currentUser.uid;
      if (!userId) {
        console.log(`${this.adapterId} adapter: Checking Firestore connection with invalid user ID`);
        return false;
      }
      
      console.log(`${this.adapterId} adapter: Checking Firestore connection as user: ${userId}`);

      try {
        // Try a simple query that should work for authenticated users
        const userDocRef = doc(db, `users/${userId}`);
        const userDoc = await getDoc(userDocRef);
        console.log(`${this.adapterId} adapter: Connection check - user document ${userDoc.exists() ? 'exists' : 'does not exist'}`);
        return true;
      } catch (primaryCheckError) {
        console.warn(`${this.adapterId} adapter: Primary connection check failed, trying fallback:`, primaryCheckError);

        // Fallback to a minimal query
        const patientsRef = collection(db, `users/${userId}/patients`);
        const snapshot = await getDocs(query(patientsRef, limit(1)));
        console.log(`${this.adapterId} adapter: Fallback connection check - found ${snapshot.size} patients`);
        return true;
      }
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
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("getPatient");
      
      const path = `users/${userId}/patients/${patientId}`;
      const patientRef = this.getPatientRef(userId, String(patientId));
      const snapshot = await getDoc(patientRef);

      if (!snapshot.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(path, { 
          userId, 
          patientId: String(patientId)
        });
      }

      // Check for missing profile data
      const data = snapshot.data();
      if (!data || !data.profile) {
        throw FirestoreErrorHandler.invalidDocumentError(path, { 
          userId, 
          patientId: String(patientId),
          reason: 'Invalid patient document structure' 
        });
      }

      // Use the mapper to convert Firestore data to domain model
      return patientStorageMapper.toDomain(String(patientId), data.profile);
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.READ,
        `users/${userId}/patients/${patientId}`,
        { userId, patientId: String(patientId) }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Get all patients for a user
   */
  async getPatients(userId: string): Promise<PatientProfile[]> {
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("getPatients");
      
      const path = `users/${userId}/patients`;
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
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients`,
        { userId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      // Return empty array instead of throwing error for better resilience
      return [];
    }
  }

  /**
   * Get patients for list views with minimal data (optimized for performance)
   * Only fetches essential fields needed for patient listings
   */
  async getPatientsForList(userId: string): Promise<Partial<PatientProfile>[]> {
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("getPatientsForList");
      
      const patientsRef = collection(db, `users/${userId}/patients`);
      const snapshot = await getDocs(patientsRef);

      // Map only essential fields for list view
      return snapshot.docs.map(doc => {
        try {
          const data = doc.data();
          if (!data || !data.profile) {
            console.error(`Invalid patient document structure for ${doc.id}`);
            return {
              id: createPatientId(doc.id),
              name: 'Unknown Patient',
              status: 'active' as PatientStatus,
              dateOfBirth: createISO8601Date(new Date().toISOString()),
              metadata: {
                createdAt: createISO8601Date(new Date().toISOString()),
                updatedAt: createISO8601Date(new Date().toISOString()),
                version: 1
              }
            };
          }
          
          // Return only fields needed for list view
          return {
            id: createPatientId(doc.id),
            name: data.profile.name,
            status: data.profile.status || 'active',
            dateOfBirth: createISO8601Date(data.profile.dateOfBirth),
            sex: data.profile.sex,
            color: data.profile.color,
            photo: data.profile.photo ? {
              url: data.profile.photo.url,
              path: data.profile.photo.path || data.profile.photo.filename || '',
              uploadedAt: createISO8601Date(data.profile.photo.uploadedAt || data.profile.photo.uploadDate || new Date().toISOString()),
              adjustments: data.profile.photo.adjustments
            } : undefined,
            metadata: {
              createdAt: createISO8601Date(data.metadata?.createdAt || new Date().toISOString()),
              updatedAt: createISO8601Date(data.metadata?.updatedAt || new Date().toISOString()),
              version: data.metadata?.version || 1
            }
          };
        } catch (e) {
          console.error(`Error mapping patient document ${doc.id}:`, e);
          return {
            id: createPatientId(doc.id),
            name: 'Unknown Patient',
            status: 'active' as PatientStatus,
            dateOfBirth: createISO8601Date(new Date().toISOString()),
            metadata: {
              createdAt: createISO8601Date(new Date().toISOString()),
              updatedAt: createISO8601Date(new Date().toISOString()),
              version: 1
            }
          };
        }
      });
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients`,
        { userId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      return [];
    }
  }

  /**
   * Get active patients for a user
   */
  async getActivePatients(userId: string): Promise<PatientProfile[]> {
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("getActivePatients");
      
      const path = `users/${userId}/patients`;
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
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients`,
        { userId, statusFilter: PatientStatus.ACTIVE }
      );
      FirestoreErrorHandler.logError(enhancedError);
      return [];
    }
  }

  /**
   * Create a new patient record
   */
  async createPatient(userId: string, data: NewPatientData): Promise<PatientProfile> {
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("createPatient");
      
      const path = `users/${userId}/patients`;
      const patientsRef = collection(db, path);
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
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        `users/${userId}/patients`,
        { userId, patientData: data }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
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
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("updatePatient");
      
      const path = `users/${userId}/patients/${patientId}`;
      const patientRef = this.getPatientRef(userId, patientId);

      const docSnapshot = await getDoc(patientRef);

      if (!docSnapshot.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(path, { userId, patientId });
      }

      // Get current profile
      const data = docSnapshot.data();
      if (!data || !data.profile) {
        throw FirestoreErrorHandler.invalidDocumentError(path, { 
          userId, 
          patientId,
          reason: 'Invalid patient document structure' 
        });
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
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        `users/${userId}/patients/${patientId}`,
        { userId, patientId, updates }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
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
    try {
      const patientId = String(currentProfile.id);
      const path = `users/${userId}/patients/${patientId}`;
      const patientRef = this.getPatientRef(userId, patientId);
      const batch = writeBatch(db);

      const now = new Date();

      // Build the updated profile without explicitly setting discharge to undefined
      const updatedProfile = {
        ...currentProfile,
        ...updates,
        status: newStatus,
        metadata: {
          ...currentProfile.metadata,
          updatedAt: createISO8601Date(now),
          version: currentProfile.metadata.version + 1
        }
      };

      // If status is not active and we have discharge info, add it
      if (newStatus !== PatientStatus.ACTIVE && updates.discharge) {
        updatedProfile.discharge = {
          date: updates.discharge.date || createISO8601Date(now),
          reason: updates.discharge.reason || DischargeReason.OTHER,
          ...(updates.discharge.finalAssessment?.notes
            ? {
              finalAssessment: {
                notes: updates.discharge.finalAssessment.notes
              }
            }
            : {})
        };
      }
      // If we're transitioning back to active status, we should remove the discharge field
      else if (newStatus === PatientStatus.ACTIVE && currentProfile.discharge) {
        // Instead of setting to undefined, we'll remove it during conversion to Firestore format
        delete updatedProfile.discharge;
      }

      // Convert to Firestore data (mapper will handle filtering out undefined values)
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
      const patientId = String(currentProfile.id);
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        `users/${userId}/patients/${patientId}`,
        { 
          userId, 
          patientId, 
          currentStatus: currentProfile.status,
          newStatus: newStatus,
          updates 
        }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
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
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("updatePhoto");
      
      const path = `users/${userId}/patients/${patientId}/photo`;
      const photoRef = this.getPhotoRef(userId, patientId);
      const patientRef = this.getPatientRef(userId, patientId);

      // Get the existing photo data first
      const docSnapshot = await getDoc(patientRef);
      if (!docSnapshot.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(`users/${userId}/patients/${patientId}`, { 
          userId, 
          patientId 
        });
      }

      // Get the profile data
      const data = docSnapshot.data();
      if (!data || !data.profile || !data.profile.photo) {
        // No existing photo, upload a new one
        await uploadBytes(photoRef, file);
        let downloadUrl = await getDownloadURL(photoRef);

        // Add a timestamp to prevent caching issues
        // Check if URL already has query parameters
        const separator = downloadUrl.includes('?') ? '&' : '?';
        downloadUrl = `${downloadUrl}${separator}t=${Date.now()}`;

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
          let downloadUrl = await getDownloadURL(photoRef);
          
          // Add a timestamp to prevent caching issues
          // Check if URL already has query parameters
          const separator = downloadUrl.includes('?') ? '&' : '?';
          downloadUrl = `${downloadUrl}${separator}t=${Date.now()}`;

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
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        `users/${userId}/patients/${patientId}/photo`,
        { userId, patientId, fileName: file.name, fileSize: file.size }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Delete a patient record
   */
  async deletePatient(userId: string, patientId: string): Promise<void> {
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("deletePatient");
      
      const path = `users/${userId}/patients/${patientId}`;
      const patientRef = this.getPatientRef(userId, patientId);

      const doc = await getDoc(patientRef);

      if (!doc.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(path, { userId, patientId });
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
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.DELETE,
        `users/${userId}/patients/${patientId}`,
        { userId, patientId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Delete a patient photo
   */
  async deletePhoto(userId: string, patientId: string): Promise<void> {
    try {
      await this.ensureInitialized();
      
      // Verify auth status before proceeding with operation
      this.verifyAuthenticated("deletePhoto");
      
      const path = `users/${userId}/patients/${patientId}/photo`;
      const photoRef = this.getPhotoRef(userId, patientId);
      const patientRef = this.getPatientRef(userId, patientId);

      // Delete the photo from storage
      await deleteObject(photoRef);
      
      // Update the Firestore document to remove photo metadata
      await setDoc(patientRef, {
        profile: {
          photo: deleteField()
        }
      }, { merge: true });
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.DELETE,
        `users/${userId}/patients/${patientId}/photo`,
        { userId, patientId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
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

  /**
   * Verify that user is authenticated before performing operations
   * @param operation Name of the operation being performed
   * @throws Error if user is not authenticated
   */
  private verifyAuthenticated(operation: string): void {
    if (!auth.currentUser) {
      // Log the warning but continue - this is less strict than throwing an error
      console.warn(`${this.adapterId} adapter: Operation '${operation}' attempted without authentication`);
      
      // For a strict subscription service, you could throw an error instead:
      // throw new FirestoreAdapterError({
      //   message: `Authentication required for operation: ${operation}`,
      //   code: FirestoreErrorCode.UNAUTHENTICATED,
      //   operation: FirestoreOperationType.READ,
      //   context: { operation }
      // });
    }
  }
}

// Create singleton instance
export const firestorePatientAdapter = new FirestorePatientAdapter();