/**
 * File: usePatients.ts
 * Path: src/features/analytics/hooks
 */

// src/components/common/forms/patient-selector/usePatientsList.ts
import { useState, useMemo, useEffect } from 'react';
import type { PatientProfile } from '@/domain/patient';
import type { PatientId } from '@/domain/patient';
import type { WeightData } from '@/domain/analytics';
import { weightAnalyticsService } from '@/api/services/analytics/WeightAnalyticsService';
import { auth } from '@/config/firebase';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';
import type { ISO8601Date } from '@/domain/shared/DateType';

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
}

export const usePatientsList = (
  patients: PatientProfile[], 
  selectedPatientId: PatientId,
  onPatientSelect?: (patientId: PatientId) => void
): UsePatientsList => {
  const [patientsWithAnalytics, setPatientsWithAnalytics] = useState<PatientWithAnalytics[]>([]);
  const [showCurrentPatients, setShowCurrentPatients] = useState(true);
  const [hasAutoSelected, setHasAutoSelected] = useState(false);

  // Fetch analytics data for all patients
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      // Initialize the specialized weight analytics service
      await weightAnalyticsService.initialize();

      const patientsWithData = await Promise.all(
        patients.map(async (patient) => {
          // Skip analytics for example patient
          if (isExamplePatient(patient.id)) {
            const exampleDate = new Date();
            exampleDate.setDate(exampleDate.getDate() - 7); // 1 week ago
            
            return {
              ...patient,
              analyticsData: {
                weightData: {
                  lastWeight: 850,
                  lastWeightDate: exampleDate.toISOString() as ISO8601Date,
                  averageChange: 15,
                  previousWeights: [
                    { date: exampleDate.toISOString() as ISO8601Date, weight: 850 },
                    { date: new Date(exampleDate.getTime() - 86400000).toISOString() as ISO8601Date, weight: 835 },
                    { date: new Date(exampleDate.getTime() - 172800000).toISOString() as ISO8601Date, weight: 820 }
                  ]
                }
              }
            };
          }
          
          try {
            // Use the specialized service directly
            const response = await weightAnalyticsService.getPatientGrowthMetrics(userId, patient.id);
            if (response.success && response.data) {
              return {
                ...patient,
                analyticsData: {
                  weightData: response.data.weightData
                }
              };
            }
          } catch (error) {
            console.error(`Error fetching weight analytics data for patient ${patient.id}:`, error);
          }
          return patient;
        })
      );

      setPatientsWithAnalytics(patientsWithData);
    };

    fetchAnalyticsData();
  }, [patients]);

  const filteredPatients = useMemo(
    () => {
      const filtered = patientsWithAnalytics.filter((patient) =>
        showCurrentPatients 
          ? patient.status === 'active'
          : patient.status !== 'active'
      );
      
      // Sort by most recent weight date
      return filtered.sort((a, b) => {
        const aDate = a.analyticsData?.weightData?.previousWeights?.[0]?.date;
        const bDate = b.analyticsData?.weightData?.previousWeights?.[0]?.date;
        
        if (!aDate && !bDate) return 0;
        if (!aDate) return 1;
        if (!bDate) return -1;
        
        return new Date(bDate).getTime() - new Date(aDate).getTime();
      });
    },
    [patientsWithAnalytics, showCurrentPatients]
  );

  // Auto-select first patient only once on initial load when no patient is selected
  useEffect(() => {
    if (
      !hasAutoSelected && 
      filteredPatients.length > 0 && 
      !selectedPatientId && 
      onPatientSelect && 
      window.location.pathname !== '/patients/records/new' // Don't auto-select on new patient form
    ) {
      setHasAutoSelected(true);
      onPatientSelect(filteredPatients[0].id);
    }
  }, [filteredPatients, selectedPatientId, onPatientSelect, hasAutoSelected]);

  const selectedPatientData = useMemo(
    () => patientsWithAnalytics.find((p) => p.id === selectedPatientId),
    [patientsWithAnalytics, selectedPatientId]
  );

  return {
    filteredPatients,
    selectedPatientData,
    showCurrentPatients,
    toggleCurrentPatients: () => setShowCurrentPatients(prev => !prev),
    defaultPatientId: filteredPatients[0]?.id
  };
};