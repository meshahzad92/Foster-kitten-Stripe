/**
 * File: useNotifications.ts
 * Path: src/features/analytics/hooks
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { createRuleEngine } from '@/features/analytics/rules/engine';
import { PatientProfile } from '@/domain/patient';
import { 
  PatientMetrics, 
  RuleEvaluation, 
  RuleContext 
} from '@/features/analytics/rules/types';
import { 
  weightMonitoringRule, 
  weightRangeRule,
  stoolHealthRule,
  stoolMonitoringRule,
  uriEmergencyRule,
  uriSeverityRule,
  uriSymptomProgressionRule,
  uriAgeRiskRule
} from '@/features/analytics/rules/definitions';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { weightAnalyticsService } from '@/api/services/analytics/WeightAnalyticsService';
import { stoolAnalyticsService } from '@/api/services/analytics/StoolAnalyticsService';

interface NotificationsState {
  isLoading: boolean;
  error: Error | null;
  notifications: {
    weight: RuleEvaluation[];
    stool: RuleEvaluation[];
    uri: RuleEvaluation[];
  };
}

/**
 * Hook for fetching patient notifications across all categories
 */
export function useNotifications() {
  const { currentUser } = useAuth();
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [state, setState] = useState<NotificationsState>({
    isLoading: true,
    error: null,
    notifications: {
      weight: [],
      stool: [],
      uri: []
    }
  });

  useEffect(() => {
    async function fetchNotifications() {
      if (!currentUser) {
        setState({
          isLoading: false,
          error: null,
          notifications: { weight: [], stool: [], uri: [] }
        });
        return;
      }

      try {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        
        // Initialize services with specialized services
        await Promise.all([
          patientRecordService.initialize(),
          weightAnalyticsService.initialize(),
          stoolAnalyticsService.initialize()
        ]);
        
        // Get all patients
        const patientsList = await patientRecordService.getActivePatients(currentUser.uid);
        setPatients(patientsList);
        
        // Create rule engine and register all rules
        const engine = createRuleEngine();
        
        // Register weight rules
        engine.registerRule(weightMonitoringRule);
        engine.registerRule(weightRangeRule);
        
        // Register stool rules
        engine.registerRule(stoolHealthRule);
        engine.registerRule(stoolMonitoringRule);
        
        // Register URI rules
        engine.registerRule(uriEmergencyRule);
        engine.registerRule(uriSeverityRule);
        engine.registerRule(uriSymptomProgressionRule);
        engine.registerRule(uriAgeRiskRule);
        
        const allNotifications = {
          weight: [] as RuleEvaluation[],
          stool: [] as RuleEvaluation[],
          uri: [] as RuleEvaluation[]
        };
        
        // Process each patient
        for (const patient of patientsList) {
          // Weight notifications - using specialized weightAnalyticsService
          try {
            const weightResponse = await weightAnalyticsService.getPatientGrowthMetrics(
              currentUser.uid,
              patient.id
            );
            
            if (weightResponse.success && weightResponse.data) {
              const metrics: PatientMetrics = {
                patientId: patient.id,
                patientName: patient.name,
                ageInDays: weightResponse.data.patientInfo.ageInDays,
                status: patient.status,
                weightData: {
                  ...weightResponse.data.weightData,
                  lastWeightDate: weightResponse.data.weightData.lastWeightDate ? 
                    String(weightResponse.data.weightData.lastWeightDate) : ''
                }
              };
              
              const weightEvaluations = engine.evaluateRules(metrics)
                .filter(result => result.context === 'weight' && result.triggered);
                
              allNotifications.weight = [
                ...allNotifications.weight,
                ...weightEvaluations
              ];
            }
          } catch (error) {
            console.error(`Error getting weight notifications for ${patient.name}:`, error);
          }
          
          // Stool notifications - using specialized stoolAnalyticsService
          try {
            const stoolResponse = await stoolAnalyticsService.getPatientStoolMetrics(
              currentUser.uid,
              patient.id
            );
            
            if (stoolResponse.success && stoolResponse.data) {
              const metrics: PatientMetrics = {
                patientId: patient.id,
                patientName: patient.name,
                ageInDays: calculateAgeInDays(patient.dateOfBirth),
                status: patient.status,
                stoolData: {
                  lastEntry: stoolResponse.data.lastEntry ?? undefined,
                  entries: stoolResponse.data.entries ?? []
                }
              };
              
              const stoolEvaluations = engine.evaluateRules(metrics)
                .filter(result => result.context === 'stool' && result.triggered);
                
              allNotifications.stool = [
                ...allNotifications.stool,
                ...stoolEvaluations
              ];
            }
          } catch (error) {
            console.error(`Error getting stool notifications for ${patient.name}:`, error);
          }
          
          // URI notifications
          try {
            // Fetch URI data (assuming there's a URI analytics service)
            // This would need to be adapted based on your actual URI data service
            const metrics: PatientMetrics = {
              patientId: patient.id,
              patientName: patient.name,
              ageInDays: calculateAgeInDays(patient.dateOfBirth),
              status: patient.status,
              uriData: {
                // This would need to be populated with real URI data
                lastEntry: undefined,
                entries: []
              }
            };
            
            const uriEvaluations = engine.evaluateRules(metrics)
              .filter(result => result.context === 'uri' && result.triggered);
              
            allNotifications.uri = [
              ...allNotifications.uri,
              ...uriEvaluations
            ];
          } catch (error) {
            console.error(`Error getting URI notifications for ${patient.name}:`, error);
          }
        }
        
        // Update state with all notifications
        setState({
          isLoading: false,
          error: null,
          notifications: allNotifications
        });
        
      } catch (error) {
        console.error('Error fetching notifications:', error);
        setState({
          isLoading: false,
          error: error instanceof Error ? error : new Error('Failed to load notifications'),
          notifications: { weight: [], stool: [], uri: [] }
        });
      }
    }
    
    fetchNotifications();
  }, [currentUser]);
  
  // Helper function to calculate age in days
  function calculateAgeInDays(dateOfBirth: string): number {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }
  
  return {
    ...state,
    patients
  };
}