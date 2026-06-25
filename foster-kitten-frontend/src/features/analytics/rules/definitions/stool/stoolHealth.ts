/**
 * File: stoolHealth.ts
 * Path: src/features/analytics/rules/definitions/stool
 */

// src/features/analytics/rules/definitions/stoolHealth.ts
import { Rule, PatientMetrics, RuleResult } from '@/features/analytics/rules/types';
import { 
    STOOL_CONSISTENCY,
    STOOL_COLORS
} from '@/domain/progress/stool/constants';
import type { 
    StoolConsistencyScore,
    StoolColor
} from '@/domain/progress/stool/types';
import { createUTCDate } from '@/utils/dates/dateUtils';

/**
 * Determines if stool consistency is in the healthy range (types 3-4)
 * Based on consistent domain constants
 */
const isHealthyConsistency = (consistency: StoolConsistencyScore): boolean => {
    // Types 3-4 are considered healthy/normal per domain constants
    return consistency === 3 || consistency === 4;
};

/**
 * Determines if stool color is in the healthy range (brown/yellow)
 * Based on consistent domain constants
 */
const isHealthyColor = (color: StoolColor): boolean => {
    // Per domain constants, brown and yellow are normal colors
    return color === 'brown' || color === 'yellow';
};

export const stoolHealthRule: Rule = {
    id: 'stool-health',
    name: 'Stool Health Indicators',
    description: 'Monitors stool consistency and color for health issues',
    context: 'stool',
    priority: 200,
    evaluate: (data: PatientMetrics): RuleResult => {
        if (!data.stoolData?.lastEntry) {
            return { 
                triggered: false, 
                severity: 'info', 
                priority: 200 
            };
        }

        const { consistency, color, date } = data.stoolData.lastEntry;

        // Format date using standard date utility for consistency
        const formattedDate = createUTCDate(date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });

        const hasUnhealthyConsistency = !isHealthyConsistency(consistency);
        const hasUnhealthyColor = !isHealthyColor(color);

        // If neither condition is unhealthy, don't trigger
        if (!hasUnhealthyConsistency && !hasUnhealthyColor) {
            return { 
                triggered: false, 
                severity: 'info', 
                priority: 200 
            };
        }

        // Create messages for each issue using domain constants
        const messages: string[] = [];

        if (hasUnhealthyConsistency) {
            // Use domain constant labels for consistency description
            messages.push(
                `${data.patientName}'s most recent stool consistency on ${formattedDate} was ` +
                `${STOOL_CONSISTENCY[consistency].label.toLowerCase()}. ` +
                `This is outside the healthy range (${STOOL_CONSISTENCY[3].label} to ${STOOL_CONSISTENCY[4].label}).`
            );
        }

        if (hasUnhealthyColor) {
            // Use domain constant clinical significance
            messages.push(
                `${data.patientName}'s most recent stool was ` +
                `${STOOL_COLORS[color].label.toLowerCase()}. ` +
                `${STOOL_COLORS[color].clinicalSignificance}.`
            );
        }

        return {
            triggered: true,
            // Color issues are considered more serious than consistency issues
            severity: hasUnhealthyColor ? 'error' : 'warning',
            priority: 200,
            message: messages.join('\n'),
            metadata: {
                hasUnhealthyConsistency,
                hasUnhealthyColor,
                consistency,
                color,
                consistencyLabel: STOOL_CONSISTENCY[consistency].label,
                colorLabel: STOOL_COLORS[color].label,
                clinicalSignificance: STOOL_COLORS[color].clinicalSignificance,
                date
            }
        };
    }
};