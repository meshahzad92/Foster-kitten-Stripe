/**
 * File: developmentHelper.ts
 * Path: src/api/services/quota
 */

// src/api/services/quota/developmentHelper.ts

/**
 * This file contains helper functions for developing with quota features locally
 * without requiring access to live Cloud Functions
 */

import { db } from '@/config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { repairQuota } from './syncEntryCount';

// Determine if we're in development mode
export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development' || 
         window.location.hostname === 'localhost' || 
         window.location.hostname === '127.0.0.1';
};

/**
 * Get quota data using a direct Firestore approach that works in local development
 * This can be used as a fallback when Cloud Functions aren't accessible
 */
export const getLocalQuotaData = async (userId: string): Promise<{ count: number; limit: number }> => {
  try {
    // First, try to get existing quota data
    const quotaRef = doc(db, `users/${userId}/system/quota`);
    const quotaDoc = await getDoc(quotaRef);
    
    if (quotaDoc.exists()) {
      const data = quotaDoc.data();
      
      if (data.entriesCount !== undefined && data.entriesLimit !== undefined) {
        return {
          count: data.entriesCount,
          limit: data.entriesLimit
        };
      }
    }
    
    // If no valid quota data exists, repair it
    console.log("No valid quota data found, repairing...");
    return await repairQuota(userId);
  } catch (error) {
    console.error("Error getting local quota data:", error);
    // Default fallback values
    return { count: 0, limit: 1000 };
  }
};

/**
 * Safely fetch data with a fallback if it fails
 * Used to handle API requests that might fail in development
 */
export const safeFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
  try {
    // First try with default CORS mode
    return await fetch(url, options);
  } catch (error) {
    console.warn("Initial fetch failed, retrying with no-cors mode:", error);
    
    // Add no-cors mode as a fallback
    const noCorsFallback = {
      ...options,
      mode: 'no-cors' as RequestMode
    };
    
    return await fetch(url, noCorsFallback);
  }
};