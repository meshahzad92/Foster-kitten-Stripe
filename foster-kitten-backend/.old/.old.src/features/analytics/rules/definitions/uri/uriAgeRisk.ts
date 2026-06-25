/**
 * File: uriAgeRisk.ts
 * Path: src/features/analytics/rules/definitions/uri
 */

// src/features/analytics/rules/definitions/uri/uriAgeRisk.ts

import { Rule, PatientMetrics, RuleResult } from '../../types';
import { URI_AGE_RISK } from '@/domain/progress/uri/constants';

/**
 * Rule that identifies increased URI risk for very young kittens
 * Prioritizes alerts for kittens under 4 weeks old with any URI symptoms
 */
export const uriAgeRiskRule: Rule = {
  id: 'uri-age-risk',
  name: 'URI Age-Based Risk Assessment',
  description: 'Highlights increased risk for very young kittens with URI symptoms',
  context: 'uri',
  priority: 320, // High priority, but below emergency rules
  evaluate: (data: PatientMetrics): RuleResult => {
    if (!data.uriData?.lastEntry) {
      return { 
        triggered: false, 
        severity: 'info', 
        priority: 320 
      };
    }

    // Get age risk category based on age in days
    const getAgeRiskCategory = () => {
      if (data.ageInDays < 28) return 'younger-than-4-weeks';
      if (data.ageInDays < 42) return '4-5-weeks';
      if (data.ageInDays < 56) return '6-8-weeks';
      return 'older-than-8-weeks';
    };
    
    const ageRiskCategory = getAgeRiskCategory();
    const ageRiskInfo = URI_AGE_RISK[ageRiskCategory];
    
    // Only trigger for high and moderate risk age groups
    const highRiskAge = ageRiskCategory === 'younger-than-4-weeks';
    const moderateRiskAge = ageRiskCategory === '4-5-weeks';
    
    // For high-risk age group, always trigger if any URI symptoms are present
    // For moderate-risk, only trigger if symptoms are beyond mild
    const hasSignificantSymptoms = data.uriData.lastEntry.highestScore > 1;
    
    // Determine if we should trigger based on age and symptom severity
    const shouldTrigger = 
      (highRiskAge && data.uriData.lastEntry.symptoms.length > 0) || // Any symptoms in high-risk age
      (moderateRiskAge && hasSignificantSymptoms); // Beyond mild symptoms in moderate-risk age
      
    if (!shouldTrigger) {
      return {
        triggered: false,
        severity: 'info',
        priority: 320
      };
    }
    
    // Craft appropriate message based on age risk level
    let message = '';
    let alertSeverity: 'warning' | 'info' = 'warning';
    
    const formatAge = (days: number): string => {
      if (days < 7) return `${days} days old`;
      const weeks = Math.floor(days / 7);
      const remainingDays = days % 7;
      return remainingDays === 0 ?
        `${weeks} weeks old` :
        `${weeks} weeks and ${remainingDays} days old`;
    };
    
    if (highRiskAge) {
      message = `⚠️ High-risk age group: ${data.patientName} is ${formatAge(data.ageInDays)} with URI symptoms. Kittens under 4 weeks are at highest risk for URI complications and may need earlier veterinary intervention.`;
      alertSeverity = 'warning';
    } else if (moderateRiskAge) {
      message = `ℹ️ Moderate-risk age group: ${data.patientName} is ${formatAge(data.ageInDays)} with URI symptoms. Monitor closely as kittens 4-5 weeks old still have developing immune systems.`;
      alertSeverity = 'info';
    }
    
    return {
      triggered: true,
      severity: alertSeverity,
      priority: 320,
      message,
      metadata: {
        ageInDays: data.ageInDays,
        ageRiskCategory,
        riskLevel: ageRiskInfo.riskLevel,
        description: ageRiskInfo.description
      }
    };
  }
};