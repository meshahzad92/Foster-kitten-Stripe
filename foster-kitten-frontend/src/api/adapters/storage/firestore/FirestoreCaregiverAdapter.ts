/**
 * File: FirestoreCaregiverAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

// src/api/adapters/storage/firestore/FirestoreCaregiverAdapter.ts

import {
  doc,
  getDoc,
  updateDoc,
  setDoc,
  collection,
  limit,
  getDocs,
  query,
  type DocumentReference
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  deleteObject,
  getDownloadURL,
  type StorageReference
} from 'firebase/storage';
import { db, storage, auth } from '@/config/firebase';
import { 
  CaregiverProfile,
  createCaregiverId,
  createISO8601Date,
} from '@/domain/caregiver';
import type { PhotoMetadata } from '@/domain/photo';
import { caregiverStorageMapper } from '@/infrastructure/firebase/mappers/CaregiverStorageMapper';
import type { FirestoreCaregiverProfile } from '@/infrastructure/firebase/types/caregiver';
import { ICaregiverStorageAdapter } from '@/api/interfaces/storage/ICaregiverStorageAdapter';
import { 
  FirestoreErrorHandler, 
  FirestoreOperationType, 
  FirestoreAdapterError,
  FirestoreErrorCode
} from './utils/FirestoreErrorHandler';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';

/**
 * Firestore implementation of the Caregiver Storage Adapter
 * Handles persistence operations for caregiver profiles
 */
export class FirestoreCaregiverAdapter implements ICaregiverStorageAdapter {
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;
  private readonly adapterId = 'caregiver';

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
    
    // Return existing promise if already initializing
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = (async () => {
      try {
        // Ensure Firebase and auth are ready
        await firebaseServiceManager.waitForFirebase();
        
        // Check connection but don't fail initialization if it doesn't work
        await this.checkConnection().catch(err => {
          console.warn("FirestoreCaregiverAdapter connection check failed:", err);
        });
        
        this.initialized = true;
      } catch (error) {
        const enhancedError = FirestoreErrorHandler.initializationError(error, this.adapterId);
        FirestoreErrorHandler.logError(enhancedError);
        throw enhancedError;
      } finally {
        // Clear the initialization promise to allow future attempts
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
        // Actual operations will fail later if authentication doesn't complete
        return true;
      }
      
      console.log(`Checking Firestore connection as user: ${currentUser.uid}`);
      
      // Try to access the current user's document if it exists
      const userDocRef = doc(db, 'caregivers', currentUser.uid);
      await getDoc(userDocRef);
      
      // If no error occurred, the connection is working
      return true;
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error, 
        FirestoreOperationType.CONNECT, 
        'caregivers', 
        { adapterId: this.adapterId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      return false;
    }
  }

  /**
   * Get caregiver reference
   */
  private getCaregiverRef(userId: string): DocumentReference<FirestoreCaregiverProfile> {
    return doc(collection(db, 'caregivers'), userId) as DocumentReference<FirestoreCaregiverProfile>;
  }

  /**
   * Get photo reference
   */
  private getPhotoRef(userId: string): StorageReference {
    return ref(storage, `caregivers/${userId}/photo`);
  }

  /**
   * Get a caregiver profile
   */
  async getProfile(userId: string): Promise<CaregiverProfile | null> {
    try {
      await this.ensureInitialized();
      
      const path = `caregivers/${userId}`;
      const docRef = this.getCaregiverRef(userId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        return null;
      }

      return caregiverStorageMapper.toDomain(userId, docSnap.data());
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error, 
        FirestoreOperationType.READ, 
        `caregivers/${userId}`, 
        { userId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Create a new caregiver profile
   */
  async createProfile(userId: string, data: Partial<CaregiverProfile>): Promise<CaregiverProfile> {
    try {
      await this.ensureInitialized();
      
      const path = `caregivers/${userId}`;
      const caregiverRef = this.getCaregiverRef(userId);
      const now = createISO8601Date(new Date().toISOString());
      
      // Create the base profile
      const profile: CaregiverProfile = {
        id: createCaregiverId(userId),
        name: data.name || 'New Caregiver',
        email: data.email || '',
        metadata: {
          createdAt: now,
          updatedAt: now,
          version: 1
        }
      };
      
      // Add optional fields
      if (data.age !== undefined) {
        profile.age = data.age;
      }
      
      if (data.location) {
        profile.location = data.location;
      }
      
      if (data.photo) {
        profile.photo = data.photo;
      }
      
      // Convert to Firestore format and save
      const firestoreData = caregiverStorageMapper.toStorage(profile);
      await setDoc(caregiverRef, firestoreData);
      
      return profile;
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error, 
        FirestoreOperationType.WRITE, 
        `caregivers/${userId}`, 
        { userId, profileData: data }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Update caregiver profile
   */
  async updateProfile(
    userId: string,
    updates: Partial<CaregiverProfile>
  ): Promise<void> {
    try {
      console.log('FirestoreCaregiverAdapter.updateProfile called with', { userId, updates });
      await this.ensureInitialized();
      
      const path = `caregivers/${userId}`;
      const caregiverRef = this.getCaregiverRef(userId);
      const docSnap = await getDoc(caregiverRef);
      
      if (!docSnap.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(path, { userId });
      }

      // Create a flat update object with specific fields to update
      const flatUpdates: Record<string, any> = {
        // Always update the metadata
        'metadata.updatedAt': new Date().toISOString().split('T')[0],
        'metadata.version': (docSnap.data().metadata?.version || 0) + 1
      };
      
      // Add basic field updates
      if (updates.name !== undefined) flatUpdates['name'] = updates.name;
      if (updates.email !== undefined) flatUpdates['email'] = updates.email;
      if (updates.age !== undefined) flatUpdates['age'] = updates.age;
      
      // Handle location updates specifically
      if (updates.location) {
        // Use dot notation for nested fields to ensure proper merging
        if (updates.location.city !== undefined) {
          flatUpdates['location.city'] = updates.location.city;
        }
        if (updates.location.state !== undefined) {
          flatUpdates['location.state'] = updates.location.state;
        }
      }
      
      // Handle photo update
      if (updates.photo !== undefined) {
        flatUpdates['photo'] = updates.photo ? {
          url: updates.photo.url,
          path: updates.photo.path,
          uploadedAt: updates.photo.uploadedAt,
          adjustments: updates.photo.adjustments
        } : null;
      }
      
      console.log('Updating Firestore document with:', flatUpdates);
      await updateDoc(caregiverRef, flatUpdates);
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error, 
        FirestoreOperationType.WRITE, 
        `caregivers/${userId}`, 
        { userId, updates }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Update caregiver photo
   */
  async updatePhoto(
    userId: string,
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ): Promise<PhotoMetadata> {
    try {
      await this.ensureInitialized();
      
      const path = `caregivers/${userId}/photo`;
      const photoRef = this.getPhotoRef(userId);
      const caregiverRef = this.getCaregiverRef(userId);

      // Upload new photo
      await uploadBytes(photoRef, file);
      const downloadUrl = await getDownloadURL(photoRef);

      const photoMetadata: PhotoMetadata = {
        url: downloadUrl,
        path: photoRef.fullPath,
        uploadedAt: createISO8601Date(new Date())
      };

      if (adjustments) {
        photoMetadata.adjustments = adjustments;
      }

      // Get current profile
      const docSnap = await getDoc(caregiverRef);
      if (!docSnap.exists()) {
        // Create profile if it doesn't exist
        await this.createProfile(userId, {
          photo: photoMetadata
        });
      } else {
        // Update existing profile
        await this.updateProfile(userId, {
          photo: photoMetadata
        });
      }

      return photoMetadata;
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error, 
        FirestoreOperationType.WRITE, 
        `caregivers/${userId}/photo`, 
        { userId, fileName: file.name, fileSize: file.size }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Delete caregiver photo
   */
  async deletePhoto(userId: string): Promise<void> {
    try {
      await this.ensureInitialized();
      
      const path = `caregivers/${userId}/photo`;
      const photoRef = this.getPhotoRef(userId);
      const caregiverRef = this.getCaregiverRef(userId);
      
      try {
        await deleteObject(photoRef);
      } catch (error) {
        console.warn('Photo might not exist in storage:', error);
      }

      // Get the current document to access metadata version
      const docSnap = await getDoc(caregiverRef);

      // Update the profile to remove photo reference
      await updateDoc(caregiverRef, {
        photo: null,
        'metadata.updatedAt': new Date().toISOString().split('T')[0],
        'metadata.version': docSnap.exists() ? (docSnap.data().metadata?.version || 0) + 1 : 1
      });
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error, 
        FirestoreOperationType.DELETE, 
        `caregivers/${userId}/photo`, 
        { userId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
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
}

// Create singleton instance
export const firestoreCaregiverAdapter = new FirestoreCaregiverAdapter();