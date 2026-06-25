/**
 * File: weightMonitoring.ts
 * Path: src/features/analytics/rules/definitions/weight
 */

// src/features/analytics/rules/definitions/weightMonitoring.ts
import { Rule, PatientMetrics, RuleResult } from '../../types';
import { 
    createUTCDate, 
    getCurrentUTCDate, 
    getDaysBetween 
} from '@/utils/dates/dateUtils';
import { KITTEN_DEVELOPMENT_STAGES } from '../../../types/ageWeightDataDays';

const MONITORING_AGE_THRESHOLD = 56; // 8 weeks

export const weightMonitoringRule: Rule = {
    id: 'weight-monitoring',
    name: 'Weight Monitoring Frequency',
    description: 'Monitors the frequency of weight measurements',
    context: 'weight',
    priority: 100,
    evaluate: (data: PatientMetrics): RuleResult => {
        // Check if patient is active (default to true if status is undefined for backward compatibility)
        const isActive = data.status === undefined || data.status === 'active';
        const isUnderMonitoringAge = data.ageInDays < MONITORING_AGE_THRESHOLD;

        // Force a notification to appear for testing
        if (isActive && isUnderMonitoringAge && data.weightData?.lastWeightDate) {
            // Proceed with the rule evaluation
        } else {
            return {
                triggered: false,
                severity: 'info',
                priority: 100
            };
        }

        // Use consistent date handling
        const lastWeightDate = createUTCDate(data.weightData.lastWeightDate);
        const currentDate = getCurrentUTCDate();
        const daysSinceWeighed = getDaysBetween(lastWeightDate, currentDate);

        // Get recommended frequency from development stages
        const weightStage = KITTEN_DEVELOPMENT_STAGES.find(stage =>
            parseInt(stage.age) === data.ageInDays
        );
        
        // Use recommended frequency from authoritative source
        let recommendedFrequency = "daily";
        let maxDaysBetweenMeasurements = 1;
        
        if (weightStage) {
            recommendedFrequency = weightStage.frequencyOfWeighing.toLowerCase();
            maxDaysBetweenMeasurements = recommendedFrequency.includes("daily") ? 1 : 2;
        }

        // Only trigger if days since weighed exceeds the recommended frequency
        const triggered = daysSinceWeighed > maxDaysBetweenMeasurements;

        // Generate a helpful message that indicates when the next weighing is needed
        let message = '';
        if (triggered) {
            message = `It has been ${daysSinceWeighed} day${daysSinceWeighed !== 1 ? 's' : ''} since ${data.patientName} was weighed. For kittens ${data.ageInDays} days old, measurements should be recorded ${recommendedFrequency}.`;
        }

        return {
            triggered,
            severity: 'warning',
            priority: 100,
            message,
            metadata: {
                daysSinceWeighed,
                lastWeightDate: lastWeightDate.toISOString(),
                isUnderMonitoringAge,
                recommendedFrequency,
                maxDaysBetweenMeasurements,
                ageInDays: data.ageInDays
            }
        };
    }
};