/**
 * File: usePatientList.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import type { PatientProfile } from '@/domain/patient';
import type { PatientStatus } from '@/domain/patient';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { weightAnalyticsService } from '@/api/services/analytics/WeightAnalyticsService';
import { calculateAgeInDays } from '@/utils/dates/dateUtils';

interface EnhancedPatient extends PatientProfile {
  analyticsData?: {
    ageInDays?: number;
    weight?: number | null;
    lastWeightDate?: string | null;
    averageGain?: number;
    lastUpdated?: Date;
    measurementQuality?: {
      totalRecords: number;
      averageMeasurementGap: number;
      lastMeasurementAge: number;
      daysTracked: number;
    };
  };
}

interface UsePatientListResult {
  patients: EnhancedPatient[];
  activePatients: EnhancedPatient[];
  pastPatients: EnhancedPatient[];
  isLoading: boolean;
  error: Error | null;
  refreshPatients: () => Promise<void>;
}

export const usePatientList = (userId?: string, options: {
  onlyActive?: boolean;
  includeAnalytics?: boolean;
} = {}): UsePatientListResult => {
  const [patients, setPatients] = useState<EnhancedPatient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Function to load patients data
  const loadPatients = useCallback(async () => {
    if (!userId) {
      setPatients([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const fetchedPatients = await patientRecordService.getPatients(userId);
      setPatients(fetchedPatients as EnhancedPatient[]);
      setError(null);
    } catch (err) {
      console.error('Error loading patients:', err);
      setError(err instanceof Error ? err : new Error('Failed to load patients'));
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Initial load
  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  // Function to refresh patients data
  const refreshPatients = useCallback(async () => {
    if (isRefreshing || !userId) return;
    
    try {
      setIsRefreshing(true);
      await loadPatients();
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, userId, loadPatients]);

  // Fetch analytics data to enhance patients
  useEffect(() => {
    // Skip if analytics not required or no patients
    if (!options.includeAnalytics || patients.length === 0 || !userId) {
      return;
    }
    
    const abortController = new AbortController();
    
    const fetchAnalyticsData = async () => {
      try {
        // Initialize the weight analytics service
        await weightAnalyticsService.initialize();

        // Create growth metrics promises using the specialized service
        const growthMetricsPromises = patients.map(patient =>
          userId ? weightAnalyticsService.getPatientGrowthMetrics(userId, patient.id) : 
          Promise.reject(new Error('User ID is undefined'))
        );

        const growthMetricsResponses = await Promise.all(growthMetricsPromises);
        
        // Process the responses to enhance patients with analytics data
        const enhancedPatients = patients.map((patient, index) => {
          const response = growthMetricsResponses[index];
          if (response.success && response.data) {
            return {
              ...patient,
              analyticsData: {
                ageInDays: response.data.patientInfo.ageInDays,
                weight: response.data.weightData.lastWeight,
                lastWeightDate: response.data.weightData.lastWeightDate,
                averageGain: response.data.weightData.averageChange,
                lastUpdated: patient.metadata.updatedAt ? new Date(patient.metadata.updatedAt) : undefined,
                measurementQuality: response.data.measurementQuality
              }
            };
          } else {
            // Provide fallback values if analytics service fails
            return {
              ...patient,
              analyticsData: {
                ageInDays: calculateAgeInDays(patient.dateOfBirth),
                weight: null,
                lastWeightDate: null,
                averageGain: 0,
                lastUpdated: patient.metadata.updatedAt ? new Date(patient.metadata.updatedAt) : undefined,
                measurementQuality: {
                  totalRecords: 0,
                  averageMeasurementGap: 0,
                  lastMeasurementAge: 0,
                  daysTracked: 0
                }
              }
            };
          }
        });

        // Update patients with analytics data if not aborted
        if (!abortController.signal.aborted) {
          setPatients(enhancedPatients);
        }
      } catch (error) {
        // Don't set error state if the request was aborted
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }
        console.error('Error fetching weight analytics data:', error);
        // Don't set error state here to avoid blocking UI if analytics data fails
      }
    };

    fetchAnalyticsData();
    
    // Cleanup function to abort requests when component unmounts or dependencies change
    return () => {
      abortController.abort();
    };
  }, [patients, userId, options.includeAnalytics]);

  // Derived state for active and past patients
  const activePatients = useMemo(() => {
    return patients.filter(patient => patient.status === 'active');
  }, [patients]);

  const pastPatients = useMemo(() => {
    return patients.filter(patient => patient.status !== 'active');
  }, [patients]);

  return { 
    patients, 
    activePatients,
    pastPatients,
    isLoading, 
    error,
    refreshPatients
  };
};