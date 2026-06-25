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
import type { WeightData } from '@/domain/analytics';
import { analyticsService } from '@/api/services/analytics/AnalyticsService';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { auth } from '@/config/firebase';
import exp from 'constants';

// Define the extended patient type with analytics data
interface PatientWithAnalytics extends PatientProfile {
  analyticsData?: {
    weightData?: WeightData;
  };
}

interface UsePatientsList {
  filteredPatients: PatientWithAnalytics[];
  selectedPatientData: PatientWithAnalytics | undefined;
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
  const [patientsWithAnalytics, setPatientsWithAnalytics] = useState<PatientWithAnalytics[]>([]);
  const [showCurrentPatients, setShowCurrentPatients] = useState(true);
  const [hasAutoSelected, setHasAutoSelected] = useState(false);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [cachedPatients, setCachedPatients] = useState<PatientProfile[]>(patients);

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

  // Update cached patients when patients prop changes
  useEffect(() => {
    setCachedPatients(patients);
  }, [patients]);

  // Function to force refresh of patients data
  const refreshPatients = useCallback(async () => {
    setIsLoadingPatients(true);
    const userId = auth.currentUser?.uid;
    if (!userId) {
      setIsLoadingPatients(false);
      return;
    }

    try {
      const freshPatients = await patientRecordService.getPatients(userId);
      setCachedPatients(freshPatients);
      
      // Also trigger analytics data refresh
      await fetchAnalyticsData(freshPatients);
    } catch (error) {
      console.error('Error refreshing patients:', error);
    } finally {
      setIsLoadingPatients(false);
    }
  }, []);

  // Function to fetch analytics data
  const fetchAnalyticsData = async (patientsToProcess: PatientProfile[]) => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      return;
    }

    try {
      await analyticsService.initialize();
      
      const patientsWithData: PatientWithAnalytics[] = await Promise.all(
        patientsToProcess.map(async (patient) => {
          try {
            const patientId = patient.id;
            
            // Get analytics data (weight metrics)
            const analyticsResponse = await analyticsService.getPatientGrowthMetrics(userId, patientId);
            
            // Create enhanced patient object
            const patientWithAnalytics: PatientWithAnalytics = {
              ...patient,
              analyticsData: analyticsResponse.success && analyticsResponse.data 
                ? { weightData: analyticsResponse.data.weightData }
                : undefined
            };
            
            return patientWithAnalytics;
          } catch (error) {
            // Return the original patient if data fetching fails
            return { ...patient } as PatientWithAnalytics;
          }
        })
      );

      setPatientsWithAnalytics(patientsWithData);
    } catch (error) {
      console.error('Error fetching patient data:', error);
    }
  };

  // Fetch analytics data for all patients
  useEffect(() => {
    setIsLoadingPatients(true);
    fetchAnalyticsData(cachedPatients).finally(() => {
      setIsLoadingPatients(false);
    });
  }, [cachedPatients]);

  const filteredPatients = useMemo(
    () => {
      // Filter by active/inactive status
      const filtered = patientsWithAnalytics.filter((patient) => {
        const isActive = patient.status === 'active';
        const shouldInclude = showCurrentPatients ? isActive : !isActive;
        return shouldInclude;
      });
      
      // Sort by most recent weight date
      const sortedPatients = filtered.sort((a, b) => {
        // Get weight dates if available
        const aWeightDate = a.analyticsData?.weightData?.previousWeights?.[0]?.date;
        const bWeightDate = b.analyticsData?.weightData?.previousWeights?.[0]?.date;
        
        if (aWeightDate && bWeightDate) {
          // Compare as strings first - this is safer than creating Date objects
          const dateCompare = bWeightDate.localeCompare(aWeightDate);
          if (dateCompare !== 0) return dateCompare;
        }
        
        // If only one has a date, prioritize that one
        if (aWeightDate && !bWeightDate) return -1;
        if (!aWeightDate && bWeightDate) return 1;
        
        // Default sorting by name if no dates available
        return a.name.localeCompare(b.name);
      });
      
      return sortedPatients;
    },
    [patientsWithAnalytics, showCurrentPatients]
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
      
      const selected = patientsWithAnalytics.find((p) => {
        // Compare IDs directly
        return p.id.valueOf() === selectedPatientId.valueOf();
      });
      
      return selected;
    },
    [patientsWithAnalytics, selectedPatientId]
  );

  return {
    filteredPatients,
    selectedPatientData,
    showCurrentPatients,
    toggleCurrentPatients: () => {
      // Toggle state
      setShowCurrentPatients(prev => {
        const newValue = !prev;
        
        // If toggling to Past patients view, refresh the data
        if (!newValue) {
          setTimeout(() => refreshPatients(), 0);
        }
        
        return newValue;
      });
    },
    defaultPatientId: filteredPatients[0]?.id,
    isLoadingPatients,
    refreshPatients
  };
};

export default usePatientsList;