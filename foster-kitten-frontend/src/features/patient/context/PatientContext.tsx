/**
 * File: PatientContext.tsx
 * Path: src/features/patient/context
 */

// src/features/patient/context/PatientContext.tsx
import React, { useState, useContext, useEffect, useCallback } from 'react';
import type { PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { auth } from '@/config/firebase';

interface PatientContextType {
  selectedPatientId: PatientId | undefined;
  setSelectedPatientId: (id: PatientId | undefined) => void;
  lastVisitedPage: string | null;
  setLastVisitedPage: (page: string) => void;
  clearStoredPatient: () => void;
}

const PatientContext = React.createContext<PatientContextType | undefined>(undefined);

export const PatientProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  // Try to get patient ID from localStorage or URL params
  const [selectedPatientId, setSelectedPatientIdInternal] = useState<PatientId | undefined>(undefined);
  
  // Track the last visited page to detect navigation between tracking pages
  const [lastVisitedPage, setLastVisitedPage] = useState<string | null>(null);
  
  // Clear stored patient from localStorage
  const clearStoredPatient = useCallback(() => {
    localStorage.removeItem('selectedPatientId');
    setSelectedPatientIdInternal(undefined);
  }, []);
  
  // Function to validate patient ID exists in the database
  const validateAndLoadPatientId = useCallback(async (patientIdStr: string): Promise<boolean> => {
    const userId = auth.currentUser?.uid;
    if (!userId) return false;
    
    try {
      // Try to get the patient from the service
      await patientRecordService.getPatient(userId, patientIdStr);
      return true;
    } catch (error) {
      console.log(`Patient ID ${patientIdStr} from storage is invalid, removing from localStorage`);
      localStorage.removeItem('selectedPatientId');
      return false;
    }
  }, []);
  
  // Function to set patient ID with extra validation
  const setSelectedPatientId = useCallback((id: PatientId | undefined) => {
    if (!id) {
      clearStoredPatient();
    } else {
      setSelectedPatientIdInternal(id);
    }
  }, [clearStoredPatient]);
  
  // Initial load - check URL params and localStorage
  useEffect(() => {
    const loadInitialPatient = async () => {
      // Check URL params first
      const urlParams = new URLSearchParams(window.location.search);
      const patientParam = urlParams.get('patientId');
      
      // Then check localStorage
      const storedPatient = localStorage.getItem('selectedPatientId');
      
      // First check URL param
      if (patientParam) {
        const isValid = await validateAndLoadPatientId(patientParam);
        if (isValid) {
          setSelectedPatientIdInternal(createPatientId(patientParam));
          return;
        }
      }
      
      // Then check localStorage
      if (storedPatient) {
        const isValid = await validateAndLoadPatientId(storedPatient);
        if (isValid) {
          setSelectedPatientIdInternal(createPatientId(storedPatient));
          return;
        }
      }
    };
    
    loadInitialPatient();
  }, [validateAndLoadPatientId]);
  
  // When patient ID changes, update URL and localStorage
  useEffect(() => {
    if (selectedPatientId) {
      // Update localStorage
      localStorage.setItem('selectedPatientId', selectedPatientId.valueOf());
      
      // Update URL params without full navigation if we're not on the new patient page
      if (!window.location.pathname.includes('/patients/records/new')) {
        const url = new URL(window.location.href);
        url.searchParams.set('patientId', selectedPatientId.valueOf());
        window.history.replaceState({}, '', url);
      }
    }
  }, [selectedPatientId]);

  const value = {
    selectedPatientId,
    setSelectedPatientId,
    lastVisitedPage,
    setLastVisitedPage,
    clearStoredPatient
  };

  return (
    <PatientContext.Provider value={value}>
      {children}
    </PatientContext.Provider>
  );
};

export const usePatientContext = () => {
  const context = useContext(PatientContext);
  if (context === undefined) {
    throw new Error('usePatientContext must be used within a PatientProvider');
  }
  return context;
};