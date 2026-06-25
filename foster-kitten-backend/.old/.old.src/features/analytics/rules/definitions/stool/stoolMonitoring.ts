/**
 * File: stoolMonitoring.ts
 * Path: src/features/analytics/rules/definitions/stool
 */

// src/features/analytics/rules/definitions/stoolMonitoring.ts

import { Rule, PatientMetrics, RuleResult } from '@/features/analytics/rules/types';
import { createUTCDate } from '@/utils/dates/dateUtils';
import { KITTEN_DEVELOPMENT_STAGES } from '@/features/analytics/types/ageWeightDataDays';

// Use same monitoring age threshold as in Weight monitoring for consistency
const MONITORING_AGE_THRESHOLD = 56; // 8 weeks
const MAX_DAYS_BETWEEN_OBSERVATIONS = 2;

export const stoolMonitoringRule: Rule = {
    id: 'stool-monitoring',
    name: 'Stool Monitoring Frequency',
    description: 'Monitors the frequency of stool observations',
    context: 'stool',
    priority: 100,
    evaluate: (data: PatientMetrics): RuleResult => {
        if (!data.stoolData?.lastEntry) {
            return { 
                triggered: false, 
                severity: 'info', 
                priority: 100 
            };
        }

        const isUnderMonitoringAge = data.ageInDays < MONITORING_AGE_THRESHOLD;
        
        if (!isUnderMonitoringAge) {
            return { 
                triggered: false, 
                severity: 'info', 
                priority: 100 
            };
        }

        // Use consistent date handling
        const lastEntryDate = createUTCDate(data.stoolData.lastEntry.date);
        const now = new Date();
        
        // Calculate days since last observation using the same utility as Weight
        const daysSinceObserved = Math.floor(
            (now.getTime() - lastEntryDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        // Get expected frequency from development stages
        const weightStage = KITTEN_DEVELOPMENT_STAGES.find(stage =>
            parseInt(stage.age) === data.ageInDays
        );
        
        // Use recommended frequency from authoritative source when available
        let recommendedFrequency = "daily";
        if (weightStage) {
            recommendedFrequency = weightStage.frequencyOfWeighing.toLowerCase();
        }

        // Determine expected days between observations
        const expectedMaxDays = recommendedFrequency.includes("daily") ? 1 : 2;
        const triggered = daysSinceObserved > expectedMaxDays;

        return {
            triggered,
            severity: 'warning',
            priority: 100,
            message: triggered ?
                `It has been ${daysSinceObserved} day${daysSinceObserved !== 1 ? 's' : ''} since a stool observation for ${data.patientName} was recorded. For kittens ${data.ageInDays} days old, observations should be recorded ${recommendedFrequency}.` :
                undefined,
            metadata: { 
                daysSinceObserved,
                lastEntryDate: lastEntryDate.toISOString(),
                isUnderMonitoringAge,
                ageInDays: data.ageInDays,
                recommendedFrequency
            }
        };
    }
};