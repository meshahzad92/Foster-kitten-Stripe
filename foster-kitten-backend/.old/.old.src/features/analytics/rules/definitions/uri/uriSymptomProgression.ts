/**
 * File: uriSymptomProgression.ts
 * Path: src/features/analytics/rules/definitions/uri
 */

// src/features/analytics/rules/definitions/uri/uriSymptomProgression.ts

import { Rule, PatientMetrics, RuleResult } from '../../types';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import { createUTCDate } from '@/utils/dates/dateUtils';

/**
 * Rule that detects worsening trends in URI symptoms
 * Alerts when symptoms are progressing negatively over time
 */
export const uriSymptomProgressionRule: Rule = {
  id: 'uri-symptom-progression',
  name: 'URI Symptom Progression',
  description: 'Detects worsening trends in URI symptoms',
  context: 'uri',
  priority: 310, // High priority for detecting negative trends
  evaluate: (data: PatientMetrics): RuleResult => {
    // Need at least 2 entries to detect progression
    if (!data.uriData?.entries || data.uriData.entries.length < 2) {
      return { 
        triggered: false, 
        severity: 'info', 
        priority: 310 
      };
    }

    // Sort entries by date (oldest to newest)
    const sortedEntries = [...data.uriData.entries].sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    
    // Need at least 2 entries within the last 7 days to detect recent trends
    const now = new Date();
    const recentEntries = sortedEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      const daysDiff = Math.floor((now.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= 7; // Within last 7 days
    });
    
    if (recentEntries.length < 2) {
      return { 
        triggered: false, 
        severity: 'info', 
        priority: 310 
      };
    }
    
    // Track symptom changes by comparing most recent two entries
    const latestEntry = recentEntries[recentEntries.length - 1];
    const previousEntry = recentEntries[recentEntries.length - 2];
    
    // Calculate days between entries
    const latestDate = createUTCDate(latestEntry.date);
    const previousDate = createUTCDate(previousEntry.date);
    const daysBetween = Math.floor(
      (latestDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    // Create a map of symptoms from previous entry
    const previousSymptomMap = new Map();
    previousEntry.symptoms.forEach(symptom => {
      previousSymptomMap.set(symptom.symptomType, symptom.score);
    });
    
    // Find worsening symptoms (increased by at least 1 point)
    const worseningSymptoms = latestEntry.symptoms.filter(symptom => {
      const previousScore = previousSymptomMap.get(symptom.symptomType) || 0;
      return symptom.score > previousScore;
    });
    
    // Find new symptoms (not present in previous entry)
    const newSymptoms = latestEntry.symptoms.filter(symptom => 
      !previousSymptomMap.has(symptom.symptomType)
    );
    
    // Especially concerning patterns
    const hasIncreasingBreathingIssues = latestEntry.symptoms.some(symptom => 
      symptom.symptomType === 'breathing' && 
      symptom.score > (previousSymptomMap.get('breathing') || 0)
    );
    
    const hasIncreasingLethargy = latestEntry.symptoms.some(symptom => 
      symptom.symptomType === 'lethargy' && 
      symptom.score > (previousSymptomMap.get('lethargy') || 0)
    );
    
    // Overall severity change
    const severityIncrease = latestEntry.highestScore > previousEntry.highestScore;
    
    // Determine if there's a concerning progression
    const hasProgressionConcern = worseningSymptoms.length > 0 || 
                                 (newSymptoms.length > 0 && latestEntry.highestScore > 1);
                                 
    if (!hasProgressionConcern) {
      return {
        triggered: false,
        severity: 'info',
        priority: 310
      };
    }
    
    // Determine severity of the alert
    let alertSeverity: 'warning' | 'error' | 'info' = 'warning';
    
    // Elevated severity for concerning patterns
    if (hasIncreasingBreathingIssues || 
        hasIncreasingLethargy || 
        (severityIncrease && latestEntry.highestScore >= 3)) {
      alertSeverity = 'error';
    }
    
    // Build an appropriate message
    let message = '';
    
    if (worseningSymptoms.length > 0) {
      // Format the worsening symptoms with their specific changes
      const symptomDescriptions = worseningSymptoms.map(symptom => {
        const previousScore = previousSymptomMap.get(symptom.symptomType) || 0;
        const symptomLabel = URI_SYMPTOMS[symptom.symptomType as UriSymptomType]?.label || 
                           symptom.symptomType;
        
        const fromSeverity = previousScore > 0 ? 
          URI_SEVERITY_LABELS[previousScore as UriSeverityScore].toLowerCase() : 
          'not present';
          
        const toSeverity = URI_SEVERITY_LABELS[symptom.score as UriSeverityScore].toLowerCase();
        
        return `${symptomLabel.toLowerCase()} (${fromSeverity} → ${toSeverity})`;
      });
      
      // Combine symptoms into readable format
      const symptomsText = symptomDescriptions.length === 1 ? 
        symptomDescriptions[0] : 
        symptomDescriptions.slice(0, -1).join(', ') + ' and ' + symptomDescriptions[symptomDescriptions.length - 1];
      
      message = `⚠️ Worsening symptoms: ${data.patientName}'s ${symptomsText} ${symptomDescriptions.length === 1 ? 'has' : 'have'} worsened in the past ${daysBetween} day${daysBetween !== 1 ? 's' : ''}.`;
    } 
    else if (newSymptoms.length > 0) {
      // Format the new symptoms
      const newSymptomLabels = newSymptoms.map(symptom => 
        URI_SYMPTOMS[symptom.symptomType as UriSymptomType]?.label?.toLowerCase() || symptom.symptomType
      );
      
      const symptomsText = newSymptomLabels.length === 1 ? 
        newSymptomLabels[0] : 
        newSymptomLabels.slice(0, -1).join(', ') + ' and ' + newSymptomLabels[newSymptomLabels.length - 1];
      
      message = `⚠️ New symptoms: ${data.patientName} has developed ${symptomsText} in the past ${daysBetween} day${daysBetween !== 1 ? 's' : ''}.`;
    }
    
    // Add specific guidance for concerning patterns
    if (hasIncreasingBreathingIssues) {
      message += ` Worsening breathing difficulties may require prompt veterinary attention.`;
    } else if (hasIncreasingLethargy) {
      message += ` Increasing lethargy is a concerning sign that requires close monitoring.`;
    } else if (severityIncrease) {
      message += ` Overall URI severity has increased from ${URI_SEVERITY_LABELS[previousEntry.highestScore as UriSeverityScore]} to ${URI_SEVERITY_LABELS[latestEntry.highestScore as UriSeverityScore]}.`;
    }
    
    return {
      triggered: true,
      severity: alertSeverity,
      priority: 310,
      message,
      metadata: {
        worseningSymptoms: worseningSymptoms.map(s => s.symptomType),
        newSymptoms: newSymptoms.map(s => s.symptomType),
        daysBetween,
        previousDate: previousDate.toISOString(),
        latestDate: latestDate.toISOString(),
        severityChange: {
          from: previousEntry.highestScore,
          to: latestEntry.highestScore
        },
        hasIncreasingBreathingIssues,
        hasIncreasingLethargy
      }
    };
  }
};