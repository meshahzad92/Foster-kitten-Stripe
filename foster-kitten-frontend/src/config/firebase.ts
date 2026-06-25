/**
 * File: firebase.ts
 * Path: src/config
 * 
 * Fixed firebase.ts that works with the updated firebaseLoader
 * Updated to use new FirestoreSettings.cache approach instead of deprecated enableIndexedDbPersistence
 */

// src/config/firebase.ts
// Keep original imports for type compatibility with existing code
import { initializeApp } from 'firebase/app';
import { 
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager,
  CACHE_SIZE_UNLIMITED,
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

// Import from firebaseLoader - make sure to fix the export in firebaseLoader.ts
import { getFirebaseConfig } from './firebaseLoader';

// Use environment variables for both production and development
const firebaseConfig = getFirebaseConfig();

// Initialize Firebase instances immediately to ensure they're available
// This avoids the "undefined" errors in code that relies on these exports
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Initialize Firestore with the new persistence approach
const db = initializeFirestore(app, {
  // Use persistentLocalCache with singleTabManager (same as enableIndexedDbPersistence)
  // Include cache size configuration within the persistentLocalCache options
  localCache: persistentLocalCache({
    tabManager: persistentSingleTabManager({
      // Pass an empty object or undefined as required by the type definition
    }),
    cacheSizeBytes: CACHE_SIZE_UNLIMITED
  })
});

const storage = getStorage(app);
const functions = getFunctions(app);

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
    const entries = oldData.entries || [];
    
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

// Set up auth persistence in the background (keep this part)
(async () => {
  try {
    await setPersistence(auth, browserLocalPersistence);
    console.log('Auth persistence set to local');
  } catch (error) {
    console.warn('Failed to set auth persistence:', error);
  }
})();

// Export everything as before
export { db, auth, storage, functions, app };