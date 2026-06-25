/**
 * File: GlobalPatientProvider.tsx
 * Path: src/components/providers
 */

// src/components/providers/GlobalPatientProvider.tsx
import React, { useState, useEffect, createContext, useContext } from 'react';
import { PatientListProvider } from '@/features/patient-records/context/PatientListContext';

// Component caching for top-level providers to prevent unnecessary remounting
const GlobalPatientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Create a stable reference to the provider
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!mounted) {
      setMounted(true);
    }
  }, [mounted]);

  return (
    <PatientListProvider>
      {children}
    </PatientListProvider>
  );
};

export default GlobalPatientProvider;