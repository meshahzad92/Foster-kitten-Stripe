/**
 * File: usePatient.ts
 * Path: src/hooks
 */

// src/hooks/usePatients.ts

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import type { PatientProfile } from '@/domain/patient';

interface UsePatientsOptions {
  onlyActive?: boolean;
}

export const usePatients = (options: UsePatientsOptions = {}) => {
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { currentUser } = useAuth();
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;
  const isMounted = useRef(true);
  
  useEffect(() => {
    // Set up the cleanup function early
    return () => {
      isMounted.current = false;
    };
  }, []);
  
  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      setPatients([]);
      return;
    }
    
    const fetchPatients = async () => {
      try {
        setLoading(true);
        
        // Try to initialize the service - handle errors gracefully
        try {
          await firebaseServiceManager.waitForFirebase();
          await patientRecordService.initialize();
        } catch (initError) {
          console.warn('Service initialization warning:', initError);
          // Continue anyway - the getPatients method will try again
        }
        
        // Fetch patients with a timeout to prevent hanging
        const fetchFunction = options.onlyActive 
          ? () => patientRecordService.getActivePatients(currentUser.uid) 
          : () => patientRecordService.getPatients(currentUser.uid);
        
        const patientsPromise = fetchFunction();
        const timeoutPromise = new Promise<PatientProfile[]>((_, reject) => 
          setTimeout(() => reject(new Error('Fetching patients timed out')), 10000)
        );
        
        const fetchedPatients = await Promise.race([patientsPromise, timeoutPromise]);
        
        if (isMounted.current) {
          setPatients(fetchedPatients);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error loading patients:', err);
        
        if (isMounted.current) {
          setError(err instanceof Error ? err : new Error(String(err)));
          
          // Implement retry logic with backoff
          if (retryCount < maxRetries) {
            console.log(`Retrying patient load (attempt ${retryCount + 1}/${maxRetries})...`);
            setRetryCount(prev => prev + 1);
            
            setTimeout(() => {
              if (isMounted.current) {
                fetchPatients();
              }
            }, 1000 * Math.pow(2, retryCount)); // Exponential backoff
          } else {
            // Max retries reached - show empty state instead of error
            if (isMounted.current) {
              setPatients([]);
              setLoading(false);
            }
          }
        }
      }
    };
    
    fetchPatients();
  }, [currentUser, retryCount, options.onlyActive]);
  
  // Provide a way to refresh data manually
  const refreshPatients = async () => {
    if (loading) return;
    setRetryCount(0); // This will trigger a refetch via the useEffect dependency
  };
  
  return { 
    patients, 
    loading, 
    error,
    refreshPatients
  };
};

export default usePatients;