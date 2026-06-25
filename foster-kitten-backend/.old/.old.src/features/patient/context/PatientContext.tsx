/**
 * File: PatientContext.tsx
 * Path: src/features/patient/context
 */

// src/features/patient/context/PatientContext.tsx
import React, { useState, useContext, useEffect } from 'react';
import type { PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';

interface PatientContextType {
  selectedPatientId: PatientId | undefined;
  setSelectedPatientId: (id: PatientId | undefined) => void;
  lastVisitedPage: string | null;
  setLastVisitedPage: (page: string) => void;
}

const PatientContext = React.createContext<PatientContextType | undefined>(undefined);

export const PatientProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  // Try to get patient ID from localStorage or URL params
  const [selectedPatientId, setSelectedPatientId] = useState<PatientId | undefined>(() => {
    // Check URL params first
    const urlParams = new URLSearchParams(window.location.search);
    const patientParam = urlParams.get('patientId');
    
    // Then check localStorage
    const storedPatient = localStorage.getItem('selectedPatientId');
    
    if (patientParam) {
      return createPatientId(patientParam);
    } else if (storedPatient) {
      return createPatientId(storedPatient);
    }
    
    return undefined;
  });
  
  // Track the last visited page to detect navigation between tracking pages
  const [lastVisitedPage, setLastVisitedPage] = useState<string | null>(null);
  
  // When patient ID changes, update URL and localStorage
  useEffect(() => {
    if (selectedPatientId) {
      // Update localStorage
      localStorage.setItem('selectedPatientId', selectedPatientId.valueOf());
      
      // Update URL params without full navigation
      const url = new URL(window.location.href);
      url.searchParams.set('patientId', selectedPatientId.valueOf());
      window.history.replaceState({}, '', url);
    }
  }, [selectedPatientId]);

  const value = {
    selectedPatientId,
    setSelectedPatientId,
    lastVisitedPage,
    setLastVisitedPage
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