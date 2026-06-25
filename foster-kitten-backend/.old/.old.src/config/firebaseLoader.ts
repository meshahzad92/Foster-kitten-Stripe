/**
 * File: firebaseLoader.ts
 * Path: src/config
 */

// src/config/firebaseLoader.ts
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { Functions } from 'firebase/functions';

// Define the Firebase config type properly
interface FirebaseConfig {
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

// Initialize Firebase services
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: any | null = null; // Use 'any' to avoid type errors
let functions: Functions | null = null;

// Initialize Firebase - this is the main function to use
export const initializeFirebase = async () => {
  if (app) {
    return { app, auth: auth!, db: db!, storage: storage!, functions: functions! };
  }

  // Dynamically import Firebase modules
  const { initializeApp } = await import('firebase/app');
  const { getAuth, setPersistence, browserSessionPersistence, browserLocalPersistence } = await import('firebase/auth');
  const { 
    getFirestore, 
    enableIndexedDbPersistence, 
    initializeFirestore, 
    CACHE_SIZE_UNLIMITED 
  } = await import('firebase/firestore');
  const { getStorage } = await import('firebase/storage');
  const { getFunctions } = await import('firebase/functions');

  // Initialize Firebase with config
  app = initializeApp(getFirebaseConfig());
  auth = getAuth(app);
  
  // Create Firestore with persistence configurations upfront
  // This eliminates the "already started" error
  try {
    db = initializeFirestore(app, {
      cacheSizeBytes: CACHE_SIZE_UNLIMITED,
    });
    
    // Try to enable persistence ONLY if not already enabled
    try {
      await enableIndexedDbPersistence(db);
      console.log('Firestore offline persistence enabled successfully');
    } catch (persistenceError: any) {
      // Handle expected persistence errors gracefully
      if (persistenceError.code === 'failed-precondition') {
        console.warn('Firestore persistence unavailable: multiple tabs open');
      } else if (persistenceError.code === 'unimplemented') {
        console.warn('Firestore persistence unavailable: browser not supported');
      } else {
        console.warn('Failed to enable Firebase offline persistence:', persistenceError);
      }
    }
  } catch (firestoreError) {
    // Fallback to standard Firestore initialization if the above fails
    console.warn('Using standard Firestore initialization due to error:', firestoreError);
    db = getFirestore(app);
  }
  
  storage = getStorage(app);
  functions = getFunctions(app);

  // Determine if we're in development mode
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  // Configure auth persistence based on environment
  try {
    if (isDevelopment) {
      console.log('Setting Firebase Auth to use session persistence (development mode)');
      await setPersistence(auth, browserSessionPersistence);
    } else {
      console.log('Setting Firebase Auth to use local persistence (production mode)');
      await setPersistence(auth, browserLocalPersistence);
    }
  } catch (error) {
    console.error('Error setting auth persistence:', error);
  }

  return { app, auth, db, storage, functions };
};

// Make lazyInitialize more robust with a timeout and promise caching
let initializationPromise: Promise<any> | null = null;

export const lazyInitialize = async (timeoutMs = 10000) => {
  if (app) {
    return { app, auth, db, storage, functions };
  }
  
  if (!initializationPromise) {
    // Create a promise with timeout
    initializationPromise = Promise.race([
      initializeFirebase(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Firebase initialization timeout')), timeoutMs)
      )
    ]).catch(err => {
      console.error('Firebase initialization failed or timed out:', err);
      initializationPromise = null; // Reset so we can try again
      throw err;
    });
  }
  
  return initializationPromise;
};

// Automatically initialize when module is imported
lazyInitialize().catch(e => console.error("Error initializing Firebase:", e));