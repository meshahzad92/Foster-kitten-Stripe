/**
 * File: FirestoreUserQuotaAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

// src/api/adapters/storage/firestore/FirestoreUserQuotaAdapter.ts

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { IUserQuotaStorageAdapter } from '@/api/interfaces/storage/IUserQuotaStorageAdapter';

export class FirestoreUserQuotaAdapter implements IUserQuotaStorageAdapter {
  private initialized = false;

  async initialize(): Promise<void> {
    this.initialized = true;
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  /**
   * Get current entry count for a user
   */
  async getUserEntryCount(userId: string): Promise<number> {
    await this.ensureInitialized();
    
    const userQuotaRef = doc(db, `users/${userId}/system/quota`);
    const docSnap = await getDoc(userQuotaRef);
    
    if (!docSnap.exists()) {
      // Initialize the quota document if it doesn't exist
      await setDoc(userQuotaRef, { 
        entriesCount: 0,
        entriesLimit: 1000
      });
      return 0;
    }
    
    const data = docSnap.data();
    return data.entriesCount || 0;
  }

  /**
   * Get the entry limit for a user
   */
  async getUserEntryLimit(userId: string): Promise<number> {
    await this.ensureInitialized();
    
    const userQuotaRef = doc(db, `users/${userId}/system/quota`);
    const docSnap = await getDoc(userQuotaRef);
    
    if (!docSnap.exists()) {
      // Initialize the quota document if it doesn't exist
      await setDoc(userQuotaRef, { 
        entriesCount: 0,
        entriesLimit: 1000
      });
      return 1000;
    }
    
    const data = docSnap.data();
    return data.entriesLimit || 1000;
  }

  /**
   * Increment the entry count for a user
   */
  async incrementEntryCount(userId: string): Promise<number> {
    await this.ensureInitialized();
    
    const userQuotaRef = doc(db, `users/${userId}/system/quota`);
    const docSnap = await getDoc(userQuotaRef);
    
    if (!docSnap.exists()) {
      // Initialize the quota document if it doesn't exist
      await setDoc(userQuotaRef, { 
        entriesCount: 1,
        entriesLimit: 1000
      });
      return 1;
    }
    
    // Increment the count
    await updateDoc(userQuotaRef, {
      entriesCount: increment(1)
    });
    
    const newCount = (docSnap.data().entriesCount || 0) + 1;
    return newCount;
  }

  /**
   * Decrement the entry count for a user
   */
  async decrementEntryCount(userId: string): Promise<number> {
    await this.ensureInitialized();
    
    const userQuotaRef = doc(db, `users/${userId}/system/quota`);
    const docSnap = await getDoc(userQuotaRef);
    
    if (!docSnap.exists()) {
      // Should not happen, but handle gracefully
      await setDoc(userQuotaRef, { 
        entriesCount: 0,
        entriesLimit: 1000
      });
      return 0;
    }
    
    const currentCount = docSnap.data().entriesCount || 0;
    const newCount = Math.max(0, currentCount - 1);
    
    // Decrement the count, ensuring it doesn't go below 0
    await updateDoc(userQuotaRef, {
      entriesCount: newCount
    });
    
    return newCount;
  }
}