/**
 * File: FirebaseServiceManager.ts
 * Path: src/api/services/firebase
 */

// src/api/services/firebase/FirebaseServiceManager.ts

import { auth, db } from '@/config/firebase';
import { lazyInitialize } from '@/config/firebaseLoader';
import { doc, getDoc, collection, getDocs, query, limit } from 'firebase/firestore';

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
    firebase: { initialized: false, error: null },
    auth: { initialized: false, error: null }
  };
  
  private constructor() {}
  
  public static getInstance(): FirebaseServiceManager {
    if (!FirebaseServiceManager.instance) {
      FirebaseServiceManager.instance = new FirebaseServiceManager();
    }
    return FirebaseServiceManager.instance;
  }
  
  /**
   * Wait for Firebase to be fully initialized
   */
  public async waitForFirebase(timeoutMs = 5000): Promise<void> {
    if (this.status.firebase.initialized) {
      return;
    }
    
    if (this.initPromise) {
      return this.initPromise;
    }
    
    this.initPromise = this.initializeFirebase(timeoutMs);
    return this.initPromise;
  }
  
  private async initializeFirebase(timeoutMs: number): Promise<void> {
    try {
      // Initialize Firebase with timeout
      await Promise.race([
        lazyInitialize(),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Firebase initialization timeout')), timeoutMs)
        )
      ]);
      
      this.status.firebase.initialized = true;
      console.log('Firebase initialized successfully');
      
      // Start auth check in background
      this.checkAuthState();
    } catch (error) {
      console.error('Firebase initialization failed:', error);
      this.status.firebase.error = error instanceof Error ? error : new Error(String(error));
      this.initPromise = null; // Reset so we can try again
      throw error;
    }
  }
  
  /**
   * Wait for a user to be authenticated
   */
  public async waitForAuth(timeoutMs = 5000): Promise<void> {
    // First ensure Firebase is initialized
    await this.waitForFirebase();
    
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
    if (!this.status.firebase.initialized) {
      await this.waitForFirebase();
    }
    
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
}

export const firebaseServiceManager = FirebaseServiceManager.getInstance();