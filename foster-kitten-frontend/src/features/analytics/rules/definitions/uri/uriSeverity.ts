/**
 * File: uriSeverity.ts
 * Path: src/features/analytics/rules/definitions/uri
 */

// src/features/analytics/rules/definitions/uri/uriSeverity.ts

import { Rule, PatientMetrics, RuleResult } from '../../types';
import { URI_SEVERITY_LABELS, URI_CARE_RECOMMENDATIONS } from '@/domain/progress/uri/constants';
import type { UriSeverityScore, UriCareRecommendation } from '@/domain/progress/uri/types';

export const uriSeverityRule: Rule = {
  id: 'uri-severity',
  name: 'URI Severity Assessment',
  description: 'Monitors URI symptoms and suggests veterinary care when needed',
  context: 'uri',
  priority: 300,
  evaluate: (data: PatientMetrics): RuleResult => {
    if (!data.uriData?.lastEntry) {
      return { 
        triggered: false, 
        severity: 'info', 
        priority: 300 
      };
    }

    const { highestScore, careRecommendation } = data.uriData.lastEntry;
    
    // Only trigger for scores requiring vet care (2 or higher)
    const needsVetCare = highestScore >= 2;
    
    // Determine severity based on score
    let alertSeverity = 'info';
    if (highestScore === 4) {
      alertSeverity = 'error';
    } else if (highestScore === 3) {
      alertSeverity = 'warning';
    } else if (highestScore === 2) {
      alertSeverity = 'warning';
    }
    
    // Get care recommendation text
    let careText = 'Monitor symptoms';
    if (careRecommendation) {
      careText = URI_CARE_RECOMMENDATIONS[careRecommendation as UriCareRecommendation] || careText;
    }
    
    return {
      triggered: needsVetCare,
      severity: alertSeverity as any,
      priority: 300,
      message: needsVetCare ? 
        `${data.patientName} has a URI severity score of ${highestScore} (${URI_SEVERITY_LABELS[highestScore as UriSeverityScore]}). ${careText}.` : 
        undefined
    };
  }
};