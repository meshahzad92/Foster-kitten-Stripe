/**
 * File: weightRange.ts
 * Path: src/features/analytics/rules/definitions/weight
 */

// src/features/analytics/rules/definitions/weightRange.ts
import { Rule, PatientMetrics, RuleResult } from '../../types';
import { KITTEN_DEVELOPMENT_STAGES } from '../../../types/ageWeightDataDays';
import { createUTCDate } from '@/utils/dates/dateUtils';

export const weightRangeRule: Rule = {
    id: 'weight-range',
    name: 'Weight Range Check',
    description: 'Checks if kitten weight is within expected range for age',
    context: 'weight',
    priority: 90,
    evaluate: (data: PatientMetrics): RuleResult => {
        const { ageInDays, weightData, patientName, status } = data;
        
        // Check if patient is active (default to true if status is undefined for backward compatibility)
        const isActive = status === undefined || status === 'active';

        // Force a notification for testing
        if (isActive && ageInDays <= 56 && weightData?.lastWeight && weightData.lastWeightDate) {
            // Proceed with the rule evaluation
        } else {
            return { triggered: false, severity: 'info', priority: 90 };
        }

        // Find the appropriate weight range from authoritative source
        const weightStage = KITTEN_DEVELOPMENT_STAGES.find(stage =>
            parseInt(stage.age) === ageInDays
        );

        if (!weightStage?.weightOz) {
            return { triggered: false, severity: 'info', priority: 90 };
        }

        // Parse the weight range consistently with WeightRangeGauge.tsx
        const [minWeight, maxWeight] = weightStage.weightOz.split('-').map(Number);
        const currentWeight = weightData.lastWeight;

        // Format date consistently
        const formattedDate = createUTCDate(weightData.lastWeightDate).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });

        // Format age consistently with the formatAge function
        const formatAge = (days: number): string => {
            if (days < 7) return `${days} days`;
            if (days < 84) {
                const weeks = Math.floor(days / 7);
                const remainingDays = days % 7;
                return remainingDays === 0 ?
                    `${weeks} weeks` :
                    `${weeks} weeks and ${remainingDays} days`;
            }
            return `${Math.floor(days / 7)} weeks`;
        };

        // Determine weight status based on range
        let weightStatus: string;
        let severity: 'warning' | 'info';
        
        // Use same threshold logic as WeightRangeGauge.tsx
        if (currentWeight < minWeight) {
            weightStatus = "below the expected range";
            severity = 'warning';
        } else if (currentWeight > maxWeight) {
            weightStatus = "above the expected range";
            severity = 'warning';
        } else {
            weightStatus = "within the expected range";
            severity = 'info';
        }

        const triggered = severity === 'warning';

        return {
            triggered,
            severity,
            priority: 90,
            message: `When last weighed on ${formattedDate}, ${patientName} was ${formatAge(ageInDays)} old and weighed ${currentWeight} oz. This is ${weightStatus} for kittens this age (${minWeight}-${maxWeight} oz).`,
            metadata: {
                weightStatus,
                minWeight,
                maxWeight,
                currentWeight,
                ageInDays
            }
        };
    }
};