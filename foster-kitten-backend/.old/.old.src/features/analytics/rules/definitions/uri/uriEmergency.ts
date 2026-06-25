/**
 * File: uriEmergency.ts
 * Path: src/features/analytics/rules/definitions/uri
 */

// src/features/analytics/rules/definitions/uri/uriEmergency.ts

import { Rule, PatientMetrics, RuleResult } from '../../types';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import type { UriSymptomType } from '@/domain/progress/uri/types';

export const uriEmergencyRule: Rule = {
  id: 'uri-emergency',
  name: 'URI Emergency Symptoms',
  description: 'Identifies life-threatening symptoms requiring immediate veterinary care',
  context: 'uri',
  priority: 350, // Higher than standard severity rule
  evaluate: (data: PatientMetrics): RuleResult => {
    if (!data.uriData?.lastEntry) {
      return { 
        triggered: false, 
        severity: 'info', 
        priority: 350 
      };
    }

    const { symptoms } = data.uriData.lastEntry;
    
    // Check for emergency symptom patterns
    const hasEmergencySymptom = symptoms.some(symptom => symptom.score === 4);
    
    // Check specifically for severe breathing difficulties (score 3+)
    const hasSevereBreathing = symptoms.some(
      symptom => symptom.symptomType === 'breathing' && symptom.score >= 3
    );
    
    // Check for lethargy + poor appetite in very young kittens
    const hasLethargyAndPoorAppetite = 
      data.ageInDays < 28 && // Young kittens
      symptoms.some(symptom => symptom.symptomType === 'lethargy' && symptom.score >= 3) &&
      symptoms.some(symptom => symptom.symptomType === 'appetite' && symptom.score >= 3);
    
    // Determine if any emergency condition is present
    const isEmergency = hasEmergencySymptom || hasSevereBreathing || hasLethargyAndPoorAppetite;
    
    if (!isEmergency) {
      return {
        triggered: false,
        severity: 'info',
        priority: 350
      };
    }
    
    // Construct appropriate emergency message
    let message = '';
    
    if (hasEmergencySymptom) {
      // Find the emergency symptom(s)
      const emergencySymptoms = symptoms
        .filter(symptom => symptom.score === 4)
        .map(symptom => URI_SYMPTOMS[symptom.symptomType as UriSymptomType]?.label || symptom.symptomType);
      
      message = `🚨 EMERGENCY: ${data.patientName} has ${emergencySymptoms.join(', ')} rated as emergency severity. Seek immediate veterinary care.`;
    } 
    else if (hasSevereBreathing) {
      message = `🚨 EMERGENCY: ${data.patientName} has severe breathing difficulties. Seek immediate veterinary care.`;
    }
    else if (hasLethargyAndPoorAppetite) {
      message = `🚨 EMERGENCY: ${data.patientName} is very lethargic with poor appetite. At ${data.ageInDays} days old, this requires immediate veterinary care.`;
    }
    
    return {
      triggered: true,
      severity: 'error',
      priority: 350,
      message
    };
  }
};