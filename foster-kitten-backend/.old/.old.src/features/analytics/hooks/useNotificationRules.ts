/**
 * File: useNotificationRules.ts
 * Path: src/features/analytics/hooks
 */

// src/features/analytics/hooks/useNotificationRules.ts

import { useMemo, useRef } from 'react';
import { createRuleEngine } from '../rules/engine';
import { 
    weightMonitoringRule, 
    weightRangeRule,
    stoolMonitoringRule,
    stoolHealthRule,
    uriEmergencyRule,
    uriSeverityRule,
    uriAgeRiskRule,
    uriSymptomProgressionRule
} from '../rules/definitions';
import type { PatientMetrics, RuleContext, RuleEvaluation } from '../rules/types';

/**
 * Hook to evaluate notification rules based on patient metrics
 * Optimized for performance with memoization
 */
export const useNotificationRules = (
    patientMetrics: PatientMetrics,
    context: RuleContext
) => {
    // Use ref to avoid recreating rules on every render
    const engineRef = useRef<ReturnType<typeof createRuleEngine> | null>(null);
    
    // Initialize engine once
    if (!engineRef.current) {
        engineRef.current = createRuleEngine();
        
        // Register all rules once
        const engine = engineRef.current;
        
        // Weight rules
        engine.registerRule(weightMonitoringRule);
        engine.registerRule(weightRangeRule);
        
        // Stool rules
        engine.registerRule(stoolMonitoringRule);
        engine.registerRule(stoolHealthRule);
        
        // URI rules
        engine.registerRule(uriEmergencyRule);
        engine.registerRule(uriSeverityRule);
        engine.registerRule(uriAgeRiskRule);
        engine.registerRule(uriSymptomProgressionRule);
    }

    // Evaluate rules with proper memoization
    return useMemo(() => {
        if (!engineRef.current) return [];
        
        // Get all evaluation results
        const allResults = engineRef.current.evaluateRules(patientMetrics);
        
        // Filter by context and triggered status
        return allResults.filter((result: RuleEvaluation) => 
            result.triggered && 
            (!context || result.context === context)
        );
        
    }, [patientMetrics, context]); // Only recompute when inputs change
};