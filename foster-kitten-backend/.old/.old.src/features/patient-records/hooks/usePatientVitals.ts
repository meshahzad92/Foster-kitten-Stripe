/**
 * File: usePatientVitals.ts
 * Path: src/features/patient-records/hooks
 */

// src/features/patient-records/hooks/usePatientVitals.ts
import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { analyticsService } from '@/api/services/analytics/AnalyticsService';
import { createRuleEngine } from '@/features/analytics/rules/engine';
import { weightMonitoringRule, weightRangeRule } from '@/features/analytics/rules/definitions';
import type { PatientProfile } from '@/domain/patient';
import type { PatientVitals } from '../types/vitals';
import type { PatientMetrics, RuleEvaluation } from '@/features/analytics/rules/types';

interface UsePatientVitalsResult {
  vitals: PatientVitals | null;
  isLoading: boolean;
  error: Error | null;
}

export const usePatientVitals = (patient: PatientProfile | null): UsePatientVitalsResult => {
  const [vitals, setVitals] = useState<PatientVitals | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!patient || !currentUser) {
      setIsLoading(false);
      setVitals(null);
      return;
    }

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Initialize analytics service
        await analyticsService.initialize();

        // Fetch growth metrics for the patient
        const response = await analyticsService.getPatientGrowthMetrics(
          currentUser.uid,
          patient.id
        );

        if (!response.success || !response.data) {
          throw new Error(response.error?.message || 'Failed to load growth metrics');
        }

        const growthMetrics = response.data;

        // Create patient metrics object for rule engine, with type adaptation
        // Ensure we always have the correct information even if discharge data is missing
        const patientMetrics: PatientMetrics = {
          patientId: patient.id,
          patientName: patient.name,
          ageInDays: growthMetrics.patientInfo.ageInDays,
          weightData: {
            ...growthMetrics.weightData,
            // Convert ISO8601Date to string for the rule engine
            lastWeightDate: growthMetrics.weightData.lastWeightDate ? 
              String(growthMetrics.weightData.lastWeightDate) : 
              ''
          },
          // Add patient status to determine if notifications should be shown
          status: patient.status
        };

        // Initialize rule engine
        const engine = createRuleEngine();
        engine.registerRule(weightMonitoringRule);
        engine.registerRule(weightRangeRule);

        // Evaluate weight-related rules
        const ruleResults = engine.evaluateRules(patientMetrics);
        
        // Filter for triggered weight-related notifications
        const weightAlerts = ruleResults
          .filter((result: RuleEvaluation) => 
            result.triggered && result.context === 'weight'
          );

        // Create the vitals object
        setVitals({
          weight: growthMetrics.weightData.lastWeight,
          weightDate: growthMetrics.weightData.lastWeightDate,
          ageInDays: growthMetrics.patientInfo.ageInDays,
          weightAlerts
        });
      } catch (err) {
        console.error('Error fetching patient vitals:', err);
        setError(err instanceof Error ? err : new Error('Failed to load patient vitals'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [patient, currentUser]);

  return { vitals, isLoading, error };
};

export default usePatientVitals;