/**
 * File: firebase.ts
 * Path: src/config
 */

// src/config/firebase.ts
// Keep original imports for type compatibility with existing code
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc,
  getDocs, 
  query, 
  where,
  orderBy, 
  serverTimestamp, 
  setDoc, 
  addDoc, 
  deleteDoc,
  writeBatch,
  DocumentReference,
  CollectionReference,
  Timestamp,
  enableIndexedDbPersistence
} from 'firebase/firestore';
import { 
  getAuth, 
  onAuthStateChanged, 
  setPersistence, 
  browserSessionPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
  signOut
} from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';

// Import from firebaseLoader
import { initializeFirebase, getFirebaseConfig } from './firebaseLoader';

// Define types for Migration Entry
interface MigrationEntry {
  createdAt: Timestamp;
  lastUpdated: Timestamp;
  migratedAt: Timestamp;
  migratedFrom: string;
  [key: string]: any; // For additional fields in entries
}

// Use environment variables for both production and development
const firebaseConfig = getFirebaseConfig();

// Initialize Firebase using the existing method
// but the actual implementation will use lazy loading under the hood
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app);

// Initialize Firebase with lazy loading
(async () => {
  try {
    await initializeFirebase();
  } catch (error) {
    console.error('Error initializing Firebase:', error);
  }
})();

// Initialize auth state tracking
export const isAuthenticated = { value: !!auth.currentUser };
onAuthStateChanged(auth, (user) => {
  isAuthenticated.value = !!user;
  console.log('Auth state changed:', user ? `User: ${user.email}` : 'No user');
});

// Force logout - completely clears authentication state
export const forceSignOut = async (): Promise<void> => {
  try {
    await signOut(auth);
    console.log('User signed out');
    
    // Attempt to clear any remaining auth data from browser storage
    try {
      // Clear IndexedDB auth state
      const request = window.indexedDB.deleteDatabase('firebaseLocalStorageDb');
      request.onsuccess = () => console.log('IndexedDB auth data cleared');
      request.onerror = () => console.warn('Error clearing IndexedDB auth data');
      
      // Clear localStorage auth data
      localStorage.removeItem('firebase:authUser:' + firebaseConfig.apiKey + ':[DEFAULT]');
      
      // Clear sessionStorage auth data
      sessionStorage.removeItem('firebase:authUser:' + firebaseConfig.apiKey + ':[DEFAULT]');
      
      console.log('Browser storage auth data cleared');
    } catch (clearError) {
      console.warn('Error clearing browser storage:', clearError);
    }
  } catch (error) {
    console.error('Force sign out error:', error);
    throw error;
  }
};

// Keep all the utility functions the same to maintain compatibility
export const getEntriesRef = (
  userId: string, 
  patientId: string
): CollectionReference => 
  collection(db, 'users', userId, 'patients', patientId, 'entries');

export const getEntryRef = (
  userId: string, 
  patientId: string, 
  entryId: string
): DocumentReference => 
  doc(db, 'users', userId, 'patients', patientId, 'entries', entryId);

// Migration utility - keep the same for compatibility
export const migrateOldDataToNewStructure = async (
  userId: string, 
  patientId: string
): Promise<void> => {
  // Keep the original implementation
  try {
    // Get old data
    const oldDocRef = doc(db, 'users', userId, 'patients', patientId, 'progress', 'data');
    const oldDoc = await getDoc(oldDocRef);
    
    if (!oldDoc.exists()) {
      return;
    }

    const oldData = oldDoc.data();
    const entries = oldData.entries as MigrationEntry[] || [];
    
    // Get new collection reference
    const entriesRef = getEntriesRef(userId, patientId);
    
    // Batch write entries to new structure
    const batch = writeBatch(db);
    let batchCount = 0;
    const maxBatchSize = 500;
    
    for (const entry of entries) {
      const newEntryRef = doc(entriesRef); // Auto-generate ID
      batch.set(newEntryRef, {
        ...entry,
        createdAt: serverTimestamp(),
        lastUpdated: serverTimestamp(),
        migratedAt: serverTimestamp(),
        migratedFrom: 'oldStructure'
      });
      
      batchCount++;
      
      // Commit batch when it reaches max size
      if (batchCount === maxBatchSize) {
        await batch.commit();
        batchCount = 0;
      }
    }
    
    // Commit any remaining entries
    if (batchCount > 0) {
      await batch.commit();
    }
    
    // Mark old data as migrated
    await setDoc(oldDocRef, {
      ...oldData,
      migratedAt: serverTimestamp(),
      migratedTo: 'newStructure'
    }, { merge: true });
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
};

// Add type-safe path builder
export const getFirestorePath = {
  user: (userId: string) => 
    `users/${userId}`,
  patient: (userId: string, patientId: string) => 
    `users/${userId}/patients/${patientId}`,
  entries: (userId: string, patientId: string) => 
    `users/${userId}/patients/${patientId}/entries`,
  entry: (userId: string, patientId: string, entryId: string) => 
    `users/${userId}/patients/${patientId}/entries/${entryId}`
};

// Add error types
export class FirebaseError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: any
  ) {
    super(message);
    this.name = 'FirebaseError';
  }
}

// Export everything as before
export { db, auth, storage, functions };