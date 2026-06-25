/**
 * File: usePatientsList.ts
 * Path: src/components/common/forms/patient-selector
 */

// src/components/common/forms/patient-selector/usePatientsList.ts
import { useState, useMemo, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { usePatientContext } from '@/features/patient/context/PatientContext';
import type { PatientProfile } from '@/domain/patient';
import type { PatientId } from '@/domain/patient';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { auth } from '@/config/firebase';

interface UsePatientsList {
  filteredPatients: PatientProfile[];
  selectedPatientData: PatientProfile | undefined;
  showCurrentPatients: boolean;
  toggleCurrentPatients: () => void;
  defaultPatientId: PatientId | undefined;
  isLoadingPatients: boolean;
  refreshPatients: () => Promise<void>;
}

export const usePatientsList = (
  patients: PatientProfile[], 
  selectedPatientId: PatientId | undefined,
  onPatientSelect?: (patientId: PatientId) => void
): UsePatientsList => {
  const location = useLocation();
  const { lastVisitedPage, selectedPatientId: contextPatientId } = usePatientContext();
  const [showCurrentPatients, setShowCurrentPatients] = useState(true);
  const [hasAutoSelected, setHasAutoSelected] = useState(false);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);

  // Function to check if we're navigating between tracking pages
  const isNavigatingBetweenTrackingPages = useCallback(() => {
    if (!lastVisitedPage) return false;
    
    const currentPath = location.pathname;
    const lastPath = lastVisitedPage.split('?')[0]; // Remove query params
    
    // Define tracking page paths
    const trackingPaths = [
      '/progress', // Main progress page
      '/weight',   // Weight tracking page
      '/stool'     // Stool tracking page
    ];
    
    // Check if both current and previous paths are tracking pages
    const isCurrentTracking = trackingPaths.some(path => currentPath.includes(path));
    const isLastTracking = trackingPaths.some(path => lastPath.includes(path));
    
    return isCurrentTracking && isLastTracking && currentPath !== lastPath;
  }, [location.pathname, lastVisitedPage]);

  // Function to force refresh of patients data
  const refreshPatients = useCallback(async () => {
    setIsLoadingPatients(true);
    const userId = auth.currentUser?.uid;
    if (!userId) {
      setIsLoadingPatients(false);
      return;
    }

    try {
      // Just refresh the patients list, no analytics data needed
      await patientRecordService.getPatients(userId);
    } catch (error) {
      console.error('Error refreshing patients:', error);
    } finally {
      setIsLoadingPatients(false);
    }
  }, []);

  const filteredPatients = useMemo(
    () => {
      // Filter by active/inactive status
      const filtered = patients.filter((patient) => {
        const isActive = patient.status === 'active';
        const shouldInclude = showCurrentPatients ? isActive : !isActive;
        return shouldInclude;
      });
      
      // Sort alphabetically by name (only sorting method now)
      const sortedPatients = filtered.sort((a, b) => {
        return a.name.localeCompare(b.name);
      });
      
      return sortedPatients;
    },
    [patients, showCurrentPatients]
  );

  // Modified auto-select logic with navigation awareness
  useEffect(() => {
    // Only attempt auto-selection if:
    // 1. We haven't auto-selected before
    // 2. We have patients to select from
    // 3. No patient is currently selected
    // 4. We have the callback function
    // 5. We're not on the new patient form
    // 6. We're not navigating between tracking pages
    if (
      !hasAutoSelected && 
      !isLoadingPatients &&
      filteredPatients.length > 0 && 
      !selectedPatientId && 
      !contextPatientId &&  // Also check context
      onPatientSelect && 
      window.location.pathname !== '/patients/records/new' &&
      !isNavigatingBetweenTrackingPages()
    ) {
      setHasAutoSelected(true);
      const firstPatientId = filteredPatients[0].id;
      onPatientSelect(firstPatientId);
    }
  }, [
    filteredPatients, 
    selectedPatientId, 
    contextPatientId,
    onPatientSelect, 
    hasAutoSelected, 
    isLoadingPatients,
    isNavigatingBetweenTrackingPages
  ]);

  const selectedPatientData = useMemo(
    () => {
      if (!selectedPatientId) return undefined;
      
      const selected = patients.find((p) => {
        // Compare IDs directly
        return p.id.valueOf() === selectedPatientId.valueOf();
      });
      
      return selected;
    },
    [patients, selectedPatientId]
  );

  return {
    filteredPatients,
    selectedPatientData,
    showCurrentPatients,
    toggleCurrentPatients: () => {
      setShowCurrentPatients(prev => !prev);
    },
    defaultPatientId: filteredPatients[0]?.id,
    isLoadingPatients,
    refreshPatients
  };
};

export default usePatientsList;