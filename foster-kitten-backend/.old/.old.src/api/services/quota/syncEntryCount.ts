/**
 * File: syncEntryCount.ts
 * Path: src/api/services/quota
 */

// src/api/services/quota/syncEntryCount.ts

import { db } from '@/config/firebase';
import { collection, getDocs, doc, setDoc, getDoc, query, where, limit } from 'firebase/firestore';

/**
 * Synchronizes the user's quota entry count with the actual number of entries
 * in their progress collection across all patients.
 * 
 * @param userId The user ID to synchronize the count for
 * @returns The updated entry count
 */
export async function syncUserEntryCount(userId: string): Promise<number> {
  try {
    console.log(`Syncing entry count for user: ${userId}`);
    let totalEntries = 0;
    
    // Primary approach: Count entries patient by patient
    // This avoids security rule issues since we access each path directly
    try {
      // Get all patients for this user
      const patientsRef = collection(db, `users/${userId}/patients`);
      const patientsSnapshot = await getDocs(patientsRef);
      
      console.log(`Found ${patientsSnapshot.size} patients`);
      
      // For each patient, count their progress entries
      for (const patientDoc of patientsSnapshot.docs) {
        const patientId = patientDoc.id;
        console.log(`Counting entries for patient: ${patientId}`);
        
        try {
          // Get progress entries for this patient
          const progressRef = collection(db, `users/${userId}/patients/${patientId}/progress`);
          const progressSnapshot = await getDocs(progressRef);
          
          const patientEntryCount = progressSnapshot.size;
          console.log(`Patient ${patientId} has ${patientEntryCount} entries`);
          
          totalEntries += patientEntryCount;
        } catch (patientError) {
          console.warn(`Skipping patient ${patientId} due to error:`, patientError);
          // Continue with next patient
        }
      }
      
      console.log(`Total entries found: ${totalEntries}`);
    } catch (error) {
      console.error('Error counting entries with primary approach:', error);
    }
    
    // Skip the collectionGroup approach since it's causing permission errors
    // Instead, try to read the existing quota document
    if (totalEntries === 0) {
      try {
        console.log('Checking existing quota document...');
        const userQuotaRef = doc(db, `users/${userId}/system/quota`);
        const quotaDoc = await getDoc(userQuotaRef);
        
        if (quotaDoc.exists()) {
          const data = quotaDoc.data();
          if (data.entriesCount !== undefined && data.entriesCount > 0) {
            console.log(`Found existing count in quota document: ${data.entriesCount}`);
            // Use existing count if it exists
            totalEntries = data.entriesCount;
          }
        }
      } catch (quotaError) {
        console.error('Error reading existing quota:', quotaError);
      }
    }
    
    // Update the quota document with the accurate count
    const userQuotaRef = doc(db, `users/${userId}/system/quota`);
    
    // Get the current quota document to preserve the limit
    let entriesLimit = 1000; // Default limit
    
    try {
      const quotaDoc = await getDoc(userQuotaRef);
      if (quotaDoc.exists()) {
        entriesLimit = quotaDoc.data().entriesLimit || 1000;
      }
    } catch (limitError) {
      console.warn('Could not read existing quota limit, using default:', limitError);
    }
    
    console.log(`Updating quota to: ${totalEntries}/${entriesLimit}`);
    
    // Update the document with the accurate count and preserve the limit
    try {
      await setDoc(userQuotaRef, { 
        entriesCount: totalEntries,
        entriesLimit: entriesLimit,
        lastUpdated: new Date().toISOString()
      }, { merge: true });
    } catch (updateError) {
      console.error('Error updating quota document:', updateError);
    }
    
    return totalEntries;
  } catch (error) {
    console.error('Error synchronizing entry count:', error);
    return 0; // Return 0 instead of throwing to prevent cascading errors
  }
}

/**
 * Repair the user's quota by synchronizing the count and returning the updated quota
 */
export async function repairQuota(userId: string): Promise<{ 
  count: number; 
  limit: number;
}> {
  try {
    const count = await syncUserEntryCount(userId);
    
    // Get the current limit from the quota document
    let limit = 1000; // Default limit
    
    try {
      const userQuotaRef = doc(db, `users/${userId}/system/quota`);
      const quotaDoc = await getDoc(userQuotaRef);
      if (quotaDoc.exists()) {
        limit = quotaDoc.data().entriesLimit || 1000;
      }
    } catch (error) {
      console.warn('Could not read quota limit, using default:', error);
    }
    
    return { count, limit };
  } catch (error) {
    console.error('Error repairing quota:', error);
    // Return default values to prevent UI errors
    return { count: 0, limit: 1000 };
  }
}