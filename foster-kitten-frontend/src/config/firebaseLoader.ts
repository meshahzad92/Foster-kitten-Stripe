/**
 * File: firebaseLoader.ts
 * Path: src/config
 * 
 * Updated implementation with modern persistence approach and eliminated duplication
 */

// src/config/firebaseLoader.ts
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { Functions } from 'firebase/functions';
import type { FirebaseStorage } from 'firebase/storage';

// Define the Firebase config type properly
export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

// Get Firebase configuration from environment variables
export const getFirebaseConfig = (): FirebaseConfig => ({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string
});

// Singleton instances
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let functions: Functions | null = null;

// Track initialization state
let isInitializing = false;
let initializationPromise: Promise<{
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
  functions: Functions;
}> | null = null;

/**
 * Initialize Firebase - this is the main function to use
 * Returns a promise that resolves to the initialized services
 */
export const initializeFirebase = async () => {
  // Return existing instances if already initialized
  if (app && auth && db && storage && functions) {
    return { app, auth, db, storage, functions };
  }

  // If initialization is in progress, return the existing promise
  if (isInitializing && initializationPromise) {
    return initializationPromise;
  }

  // Set flag and create new initialization promise
  isInitializing = true;
  
  // Create a new initialization promise
  initializationPromise = (async () => {
    try {
      // Dynamically import Firebase modules
      const { initializeApp } = await import('firebase/app');
      const { getAuth, setPersistence, browserLocalPersistence } = await import('firebase/auth');
      const { 
        initializeFirestore, 
        persistentLocalCache, 
        persistentSingleTabManager,
        CACHE_SIZE_UNLIMITED 
      } = await import('firebase/firestore');
      const { getStorage } = await import('firebase/storage');
      const { getFunctions } = await import('firebase/functions');

      // Initialize Firebase with config if not already initialized
      if (!app) {
        console.log('Initializing Firebase app');
        app = initializeApp(getFirebaseConfig());
      }

      // Initialize Auth if not already initialized
      if (!auth && app) {
        console.log('Initializing Firebase Auth');
        auth = getAuth(app);
        
        try {
          console.log('Setting Firebase Auth to use local persistence');
          await setPersistence(auth, browserLocalPersistence);
        } catch (error) {
          console.error('Error setting auth persistence:', error);
        }
      }

      // Initialize Firestore if not already initialized
      if (!db && app) {
        console.log('Initializing Firebase Firestore with persistent cache');
        // Use the new persistence approach directly during initialization
        db = initializeFirestore(app, {
          localCache: persistentLocalCache({
            tabManager: persistentSingleTabManager({
              // Pass an empty object or undefined as required by the type definition
            }), 
            cacheSizeBytes: CACHE_SIZE_UNLIMITED
          })
        });
        
        console.log('Firestore offline persistence enabled via localCache configuration');
      }

      // Initialize Storage if not already initialized
      if (!storage && app) {
        console.log('Initializing Firebase Storage');
        storage = getStorage(app);
      }

      // Initialize Functions if not already initialized
      if (!functions && app) {
        console.log('Initializing Firebase Functions');
        functions = getFunctions(app);
      }

      // Return all initialized services
      return { 
        app: app!, 
        auth: auth!, 
        db: db!, 
        storage: storage!, 
        functions: functions! 
      };
    } catch (error) {
      console.error('Firebase initialization error:', error);
      throw error;
    } finally {
      isInitializing = false;
    }
  })();

  return initializationPromise;
};

/**
 * Lazy initialization with timeout - used by FirebaseServiceManager
 * This function matches the API of the original lazyInitialize but uses
 * our improved initialization flow
 */
export const lazyInitialize = async (timeoutMs = 10000) => {
  try {
    // If all services are already initialized, return them
    if (app && auth && db && storage && functions) {
      return { app, auth, db, storage, functions };
    }

    // Create a promise with timeout
    return await Promise.race([
      initializeFirebase(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Firebase initialization timeout')), timeoutMs)
      )
    ]);
  } catch (err) {
    console.error('Firebase initialization failed or timed out:', err);
    // Reset initialization state to allow future attempts
    isInitializing = false;
    initializationPromise = null;
    throw err;
  }
};