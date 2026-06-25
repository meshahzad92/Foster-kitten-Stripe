/**
 * File: FirebaseServiceManager.ts
 * Path: src/api/services/firebase
 * 
 * Updated to work with the fixed Firebase initialization
 */

import { auth, db } from '@/config/firebase';
import { doc, getDoc, collection, getDocs, query, limit } from 'firebase/firestore';
import type { PatientId } from '@/domain/patient';
import type { BaseService } from '../common/BaseService';

interface ServiceStatus {
  initialized: boolean;
  error: Error | null;
}

class FirebaseServiceManager {
  private static instance: FirebaseServiceManager;
  private initPromise: Promise<void> | null = null;
  private status: {
    firebase: ServiceStatus;
    auth: ServiceStatus;
  } = {
    firebase: { initialized: true, error: null }, // Firebase is now initialized immediately
    auth: { initialized: false, error: null }
  };
  
  private constructor() {
    // Check auth state immediately
    this.checkAuthState();
  }
  
  public static getInstance(): FirebaseServiceManager {
    if (!FirebaseServiceManager.instance) {
      FirebaseServiceManager.instance = new FirebaseServiceManager();
    }
    return FirebaseServiceManager.instance;
  }
  
  /**
   * Wait for Firebase to be fully initialized
   * Since we now initialize Firebase immediately in firebase.ts,
   * this method mostly exists for compatibility
   */
  public async waitForFirebase(timeoutMs = 5000): Promise<void> {
    // Firebase is already initialized in firebase.ts
    this.status.firebase.initialized = true;
    return Promise.resolve();
  }
  
  /**
   * Check if authentication is ready without waiting
   * @returns boolean indicating if auth is ready
   */
  public checkAuthReady(): boolean {
    return this.status.auth.initialized || auth.currentUser !== null;
  }
  
  /**
   * Wait for a user to be authenticated
   */
  public async waitForAuth(timeoutMs = 5000): Promise<void> {
    if (this.status.auth.initialized) {
      return;
    }
    
    // If already authenticated, resolve immediately
    if (auth.currentUser) {
      this.status.auth.initialized = true;
      return;
    }
    
    // Wait for auth state to change or timeout
    return new Promise<void>((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        unsubscribe();
        // Don't reject, just warn - this is a soft timeout
        console.warn('Auth state check timed out');
        this.status.auth.initialized = true; // Mark as initialized anyway
        resolve();
      }, timeoutMs);
      
      const unsubscribe = auth.onAuthStateChanged((user) => {
        clearTimeout(timeoutId);
        unsubscribe();
        this.status.auth.initialized = true;
        console.log('Auth state resolved:', user ? 'User authenticated' : 'No user');
        resolve();
      }, (error) => {
        clearTimeout(timeoutId);
        unsubscribe();
        console.error('Auth state check error:', error);
        this.status.auth.error = error;
        reject(error);
      });
    });
  }
  
  private checkAuthState(): void {
    if (auth.currentUser) {
      this.status.auth.initialized = true;
    }
  }
  
  /**
   * Check if Firestore is available and can be used
   */
  public async checkFirestoreAvailability(): Promise<boolean> {    
    try {
      // Try a simple Firestore operation
      if (!auth.currentUser) {
        console.warn('Checking Firestore without authenticated user');
        return false;
      }
      
      try {
        // First try: Simple query to a user document
        const userDocRef = doc(db, `users/${auth.currentUser.uid}`);
        await getDoc(userDocRef);
      } catch (firstError) {
        console.warn("First check failed, trying fallback:", firstError);
        
        // Second try: Fallback to a minimal collection query
        const patientsRef = collection(db, `users/${auth.currentUser.uid}/patients`);
        await getDocs(query(patientsRef, limit(1)));
      }
      
      return true;
    } catch (error) {
      console.warn('Firestore availability check failed:', error);
      return false;
    }
  }
  
  /**
   * Get current initialization status
   */
  public getStatus(): { firebase: boolean; auth: boolean } {
    return {
      firebase: this.status.firebase.initialized,
      auth: this.status.auth.initialized
    };
  }

  /**
   * Safe subscription creation that ensures service is initialized first
   * Handles service initialization before setting up a subscription
   * 
   * @param service The service to use
   * @param userId User ID for the subscription
   * @param patientId Patient ID for the subscription
   * @param subscribeMethod The service's subscribe method
   * @param callback Function to call with updates
   * @param onError Optional error handler
   * @returns Unsubscribe function
   */
  public createSafeSubscription<T>(
    service: BaseService,
    userId: string,
    patientId: PatientId | string,
    subscribeMethod: (
      userId: string,
      patientId: PatientId | string,
      callback: (data: T[]) => void,
      onError?: (error: Error) => void
    ) => () => void,
    callback: (data: T[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    // Helper for error handling
    const handleError = (error: unknown) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(`Subscription error: ${String(error)}`));
      }
    };
    
    // Subscription state
    let unsubscribe: (() => void) | null = null;
    let hasErrored = false;
    
    // Method to create the subscription after initialization
    const createSubscription = async () => {
      if (hasErrored) return;
      
      try {
        // Ensure service is initialized
        if (!service.isInitialized()) {
          await service.initialize();
        }
        
        // Create subscription
        unsubscribe = subscribeMethod.call(service, userId, patientId, callback, handleError);
      } catch (error) {
        hasErrored = true;
        handleError(error);
      }
    };
    
    // Begin subscription setup immediately
    (async () => {
      try {
        await createSubscription();
      } catch (error) {
        hasErrored = true;
        handleError(error);
      }
    })();
    
    // Return cleanup function
    return () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    };
  }
}

export const firebaseServiceManager = FirebaseServiceManager.getInstance();