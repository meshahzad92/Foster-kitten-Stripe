/**
 * File: TopHeaderProvider_DEPRECATED.tsx
 * Path: src/components/providers
 */

// src/components/providers/TopHeaderProvider.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { PatientProfile, PatientId } from '@/domain/patient';

// Create a context to maintain TopHeader state
interface TopHeaderContextType {
  selectedPatient: PatientId | undefined;
  patients: PatientProfile[];
  setSelectedPatient: (patient: PatientId | undefined) => void;
  setPatients: (patients: PatientProfile[]) => void;
  preventHeaderFlash: boolean;
}

const TopHeaderContext = createContext<TopHeaderContextType | undefined>(undefined);

// Provider component
export const TopHeaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedPatient, setSelectedPatient] = useState<PatientId | undefined>(undefined);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [preventHeaderFlash, setPreventHeaderFlash] = useState(false);
  const location = useLocation();

  // When location changes, set flag to prevent header flash
  useEffect(() => {
    setPreventHeaderFlash(true);
    // Reset after navigation completes
    const timer = setTimeout(() => {
      setPreventHeaderFlash(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <TopHeaderContext.Provider 
      value={{ 
        selectedPatient, 
        patients, 
        setSelectedPatient, 
        setPatients,
        preventHeaderFlash
      }}
    >
      {children}
    </TopHeaderContext.Provider>
  );
};

// Custom hook to use the context
export const useTopHeader = () => {
  const context = useContext(TopHeaderContext);
  if (!context) {
    throw new Error('useTopHeader must be used within a TopHeaderProvider');
  }
  return context;
};