/**
 * File: PatientListContext.tsx
 * Path: src/features/patient-records/context
 */

// src/features/patient-records/context/PatientListContext.tsx
import React, { createContext, useContext, useMemo } from 'react';
import { usePatientList } from '@/features/patient-records/hooks/usePatientList';
import type { PatientProfile } from '@/domain/patient';

interface PatientListContextValue {
  patients: PatientProfile[];
  activePatients: PatientProfile[];
  pastPatients: PatientProfile[];
  isLoading: boolean;
  error: Error | null;
}

const PatientListContext = createContext<PatientListContextValue | undefined>(undefined);

export const PatientListProvider: React.FC<{ children: React.ReactNode }> = ({ 
  children 
}) => {
  const { patients, isLoading, error } = usePatientList();

  const value = useMemo(() => ({
    patients,
    activePatients: patients.filter(p => p.status === 'active'),
    pastPatients: patients.filter(p => p.status !== 'active'),
    isLoading,
    error
  }), [patients, isLoading, error]);

  return (
    <PatientListContext.Provider value={value}>
      {children}
    </PatientListContext.Provider>
  );
};

export const usePatientListContext = () => {
  const context = useContext(PatientListContext);
  if (context === undefined) {
    throw new Error('usePatientListContext must be used within a PatientListProvider');
  }
  return context;
};