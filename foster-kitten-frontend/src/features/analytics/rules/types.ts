/**
 * File: types.ts
 * Path: src/features/analytics/rules
 */

// src/features/analytics/rules/types.ts

import type { UIDateString } from '@/types/core/progress';
import type { StoolConsistencyScore, StoolColor, StoolQuantity } from '@/domain/progress/stool/types';
import type { UriSymptomType, UriSeverityScore, UriCareRecommendation } from '@/domain/progress/uri/types';
import type { PatientId } from '@/domain/patient';

/**
 * Base data structure for what can be analyzed by rules
 */
export type PatientMetrics = {
    patientId?: PatientId;
    patientName: string;
    ageInDays: number;
    // Patient status, needed for active/inactive state rules
    status?: 'active' | 'completed' | 'archived';
    // Weight metrics
    weightData?: {
        lastWeight: number | null;
        lastWeightDate: UIDateString;
        averageChange?: number;
        previousWeights?: Array<{
            weight: number;
            date: UIDateString;
        }>;
    };
    // Stool metrics
    stoolData?: {
        lastEntry?: {
            date: UIDateString;
            consistency: StoolConsistencyScore;
            color: StoolColor;
            quantity: StoolQuantity;
        };
        entries?: Array<{
            date: UIDateString;
            consistency: StoolConsistencyScore;
            color: StoolColor;
            quantity: StoolQuantity;
        }>;
    };
    // URI metrics
    uriData?: {
        lastEntry?: {
            date: UIDateString;
            highestScore: UriSeverityScore;
            careRecommendation: UriCareRecommendation;
            symptoms: Array<{
                symptomType: UriSymptomType;
                score: UriSeverityScore;
            }>;
        };
        entries?: Array<{
            date: UIDateString;
            highestScore: UriSeverityScore;
            careRecommendation: UriCareRecommendation;
            symptoms: Array<{
                symptomType: UriSymptomType;
                score: UriSeverityScore;
            }>;
        }>;
    };
};

/**
 * Severity levels for rule results
 */
export type RuleSeverity = 'info' | 'warning' | 'error';

/**
 * Context types for rules
 */
export type RuleContext = 'weight' | 'stool' | 'uri';

/**
 * Metadata for rule results
 */
export interface RuleMetadata {
    [key: string]: unknown;
    recommendedAction?: string;
    urgency?: 'high' | 'medium' | 'low';
    actionLink?: string;
    actionLabel?: string;
    hasUnhealthyConsistency?: boolean;
    hasUnhealthyColor?: boolean;
    consistency?: StoolConsistencyScore;
    color?: StoolColor;
    quantity?: StoolQuantity;
    consistencyLabel?: string;
    colorLabel?: string;
    clinicalSignificance?: string;
    date?: UIDateString;
    daysSinceObserved?: number;
    lastEntryDate?: UIDateString;
    isUnderMonitoringAge?: boolean;
    ageInDays?: number;
    weightStatus?: string;
    minWeight?: number;
    maxWeight?: number;
    currentWeight?: number;
    recommendedFrequency?: string;
    maxDaysBetweenMeasurements?: number;
}

/**
 * Structure of a rule result
 */
export interface RuleResult {
    triggered: boolean;
    message?: string;
    severity: RuleSeverity;
    priority: number;
    metadata?: RuleMetadata;
}

/**
 * Rule definition interface
 */
export interface Rule {
    id: string;
    name: string;
    description: string;
    context: RuleContext;
    priority: number;
    evaluate: (data: PatientMetrics) => RuleResult;
}

/**
 * Rule evaluation output with context
 */
export interface RuleEvaluation extends RuleResult {
    ruleId: string;
    context: RuleContext;
}

/**
 * Rule engine interface
 */
export interface RuleEngine {
    registerRule(rule: Rule): void;
    evaluateRules(data: PatientMetrics): RuleEvaluation[];
    clearRules?(): void;
    getRules?(): Array<{ id: string; name: string; context: string }>;
    setDebugMode?(enabled: boolean): void;
}