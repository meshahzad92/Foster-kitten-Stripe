/**
 * File: usePatientList.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect } from 'react';
import type { PatientProfile } from '@/domain/patient';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { analyticsService } from '@/api/services/analytics/AnalyticsService';

interface UsePatientListResult {
  patients: PatientProfile[];
  isLoading: boolean;
  error: Error | null;
}

export const usePatientList = (userId?: string): UsePatientListResult => {
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadPatients = async () => {
      if (!userId) {
        setPatients([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const fetchedPatients = await patientRecordService.getPatients(userId);
        setPatients(fetchedPatients);
        setError(null);
      } catch (err) {
        console.error('Error loading patients:', err);
        setError(err instanceof Error ? err : new Error('Failed to load patients'));
      } finally {
        setIsLoading(false);
      }
    };

    loadPatients();
  }, [userId]);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      if (!analyticsService.initialize()) {
        await analyticsService.initialize();
      }

      const growthMetricsPromises = patients.map(patient =>
        userId ? analyticsService.getPatientGrowthMetrics(userId, patient.id) : Promise.reject(new Error('User ID is undefined'))
      );

      try {
        const growthMetrics = await Promise.all(growthMetricsPromises);
        // ...existing code...
      } catch (error) {
        console.error('Error fetching analytics data:', error);
        setError(error as Error);
      }
    };

    if (patients.length > 0) {
      fetchAnalyticsData();
    }
  }, [patients, userId]);

  return { patients, isLoading, error };
};