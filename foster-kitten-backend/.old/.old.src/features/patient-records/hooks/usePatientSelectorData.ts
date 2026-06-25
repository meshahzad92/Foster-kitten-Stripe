/**
 * File: usePatientSelectorData.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import type { PatientProfile } from '@/domain/patient';
import { usePatientList } from './usePatientList';

export const usePatientSelectorData = () => {
  const { currentUser } = useAuth();
  const { patients, isLoading, error } = usePatientList(currentUser?.uid);

  return {
    patients,
    isLoading,
    error
  };
};