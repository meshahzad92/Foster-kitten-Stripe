/**
 * File: UriCareDecisionSupport.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriCareDecisionSupport.tsx

import React, { useMemo } from 'react';
import { Warning, ErrorOutline, AssignmentTurnedIn, InfoOutlined } from '@mui/icons-material';
import { URI_SEVERITY_LABELS, URI_CARE_RECOMMENDATIONS, URI_AGE_RISK } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSeverityScore, UriCareRecommendation } from '@/domain/progress/uri/types';
import { createUTCDate } from '@/utils/dates/dateUtils';

/**
 * Consolidated component that combines Veterinary Care Indicator, URI Age-Risk, and URI Emergency
 * to provide a single, clear recommendation with supporting context
 */
const UriCareDecisionSupport: React.FC<UriChartProps> = ({ 
  uriData, 
  ageInDays, 
  patientName 
}) => {
  if (!uriData?.lastEntry) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Define care configurations - moved outside of useMemo to prevent null reference
  const careConfigs = {
    1: {
      actionRequired: false,
      icon: <AssignmentTurnedIn sx={{ fontSize: 32, color: '#10b981' }} />,
      title: 'Monitor Only',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      actionColor: 'bg-green-100 text-green-700',
      timeline: 'Continue monitoring'
    },
    2: {
      actionRequired: true,
      icon: <InfoOutlined sx={{ fontSize: 32, color: '#eab308' }} />,
      title: 'Veterinary Care Soon',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800',
      actionColor: 'bg-yellow-100 text-yellow-700',
      timeline: 'Within 1-2 days'
    },
    3: {
      actionRequired: true,
      icon: <Warning sx={{ fontSize: 32, color: '#f97316' }} />,
      title: 'Urgent Veterinary Care',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      textColor: 'text-orange-800',
      actionColor: 'bg-orange-100 text-orange-700',
      timeline: 'Within 12-24 hours'
    },
    4: {
      actionRequired: true,
      icon: <ErrorOutline sx={{ fontSize: 32, color: '#ef4444' }} />,
      title: 'Emergency Care',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      actionColor: 'bg-red-100 text-red-700',
      timeline: 'Immediately'
    }
  };

  // Default care config in case severity is invalid
  const defaultCareConfig = careConfigs[1];

  // Analyze all factors to determine care recommendations
  const { 
    actionRequired,
    severity,
    careConfig,
    ageRiskInfo,
    emergencyFactors,
    actionTimeline,
    lastAssessmentDate,
    careRecommendation
  } = useMemo(() => {
    // Early return with defaults if entry is missing
    if (!uriData.lastEntry) {
      return {
        actionRequired: false,
        severity: 1,
        careConfig: defaultCareConfig,
        ageRiskInfo: null,
        emergencyFactors: {
          hasEmergencySymptom: false,
          hasSevereBreathing: false,
          hasLethargyAndPoorAppetite: false,
          isEmergency: false
        },
        actionTimeline: defaultCareConfig.timeline,
        lastAssessmentDate: null,
        careRecommendation: ''
      };
    }

    const lastEntry = uriData.lastEntry;
    const highestScore = lastEntry.highestScore as UriSeverityScore;
    const careRecommendation = lastEntry.careRecommendation as UriCareRecommendation;
    
    // Format last assessment date
    const lastDate = createUTCDate(lastEntry.date);
    const today = new Date();
    const daysSinceAssessment = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Determine age risk category
    const getAgeRiskCategory = () => {
      if (ageInDays < 28) return 'younger-than-4-weeks';
      if (ageInDays < 42) return '4-5-weeks';
      if (ageInDays < 56) return '6-8-weeks';
      return 'older-than-8-weeks';
    };
    
    const ageRiskCategory = getAgeRiskCategory();
    const ageRiskInfo = URI_AGE_RISK[ageRiskCategory];
    
    // Check for emergency symptoms
    const hasEmergencySymptom = lastEntry.symptoms.some(symptom => symptom.score === 4);
    
    // Check specifically for severe breathing difficulties (score 3+)
    const hasSevereBreathing = lastEntry.symptoms.some(
      symptom => symptom.symptomType === 'breathing' && symptom.score >= 3
    );
    
    // Check for lethargy + poor appetite in very young kittens
    const hasLethargyAndPoorAppetite = 
      ageInDays < 28 && // Young kittens
      lastEntry.symptoms.some(symptom => symptom.symptomType === 'lethargy' && symptom.score >= 3) &&
      lastEntry.symptoms.some(symptom => symptom.symptomType === 'appetite' && symptom.score >= 3);
    
    // Determine if any emergency condition is present
    const isEmergency = hasEmergencySymptom || hasSevereBreathing || hasLethargyAndPoorAppetite;
    
    // Age-adjusted severity calculation
    let ageAdjustedSeverity = highestScore;
    
    // Apply age risk factor to severity
    if (ageInDays < 28) { // younger than 4 weeks
      ageAdjustedSeverity = Math.min(4, highestScore + 1) as UriSeverityScore; // Increase severity by 1 for very young kittens
    } else if (ageInDays < 42 && highestScore >= 2) { // 4-5 weeks with moderate+ symptoms
      // Round up to the next severity level
      ageAdjustedSeverity = Math.min(4, Math.ceil(highestScore + 0.1)) as UriSeverityScore; 
    }
    
    // Action configuration based on final severity
    const finalSeverity = isEmergency ? 4 : Math.max(highestScore, ageAdjustedSeverity);
    
    // Ensure we have a valid severity (1-4) and fall back to 1 if invalid
    const safeSeverity = (finalSeverity >= 1 && finalSeverity <= 4) 
      ? finalSeverity as UriSeverityScore
      : 1 as UriSeverityScore;
    
    // Get care config
    const config = careConfigs[safeSeverity];
    
    // Get care recommendation text
    const recommendationText = URI_CARE_RECOMMENDATIONS[careRecommendation] || '';
    
    return {
      actionRequired: safeSeverity >= 2,
      severity: safeSeverity,
      careConfig: config,
      ageRiskInfo,
      emergencyFactors: {
        hasEmergencySymptom,
        hasSevereBreathing,
        hasLethargyAndPoorAppetite,
        isEmergency
      },
      actionTimeline: config.timeline,
      lastAssessmentDate: {
        formatted: lastDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        daysSince: daysSinceAssessment
      },
      careRecommendation: recommendationText
    };
  }, [uriData.lastEntry, ageInDays, defaultCareConfig]);

  // Get emergency symptoms to display if they exist
  const emergencySymptoms = useMemo(() => {
    if (!emergencyFactors?.isEmergency || !uriData.lastEntry) return [];
    
    const symptoms: string[] = [];
    
    if (emergencyFactors.hasEmergencySymptom) {
      // Find the emergency symptom(s)
      const emergencySymptomsList = uriData.lastEntry.symptoms
        .filter(symptom => symptom.score === 4)
        .map(symptom => symptom.symptomType);
      
      if (emergencySymptomsList && emergencySymptomsList.length > 0) {
        symptoms.push(`Emergency-level ${emergencySymptomsList.join(', ')}`);
      }
    }
    
    if (emergencyFactors.hasSevereBreathing) {
      symptoms.push('Severe breathing difficulties');
    }
    
    if (emergencyFactors.hasLethargyAndPoorAppetite) {
      symptoms.push('Lethargy combined with poor appetite in a very young kitten');
    }
    
    return symptoms;
  }, [uriData.lastEntry, emergencyFactors]);

  // Get age risk message
  const ageRiskMessage = useMemo(() => {
    if (ageInDays < 28) {
      return `High-risk age group: Kittens under 4 weeks are at highest risk for URI complications.`;
    } else if (ageInDays < 42) {
      return `Moderate-risk age group: Kittens 4-5 weeks old require close monitoring.`;
    } else if (ageInDays < 56) {
      return `Lower-risk age group: Kittens 6-8 weeks old are less vulnerable but still need care.`;
    }
    return `Standard risk: Cats older than 8 weeks typically have stronger immune systems.`;
  }, [ageInDays]);

  // If we don't have a care config for some reason, use the default
  const displayCareConfig = careConfig || defaultCareConfig;

  return (
    <div className={`rounded-lg border ${displayCareConfig.borderColor} shadow-sm overflow-hidden`}>
      {/* Header */}
      <div className={`${displayCareConfig.bgColor} ${displayCareConfig.textColor} px-4 py-3 border-b ${displayCareConfig.borderColor}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {displayCareConfig.icon}
            <h3 className="text-lg font-semibold">{displayCareConfig.title}</h3>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${displayCareConfig.actionColor}`}>
            {URI_SEVERITY_LABELS[severity as UriSeverityScore] || 'Unknown'}
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="p-4 md:p-6">
        {/* Primary Recommendation */}
        <div className={`flex gap-3 p-4 rounded-lg ${displayCareConfig.bgColor} ${displayCareConfig.textColor} mb-4`}>
          <div className="flex-shrink-0 mt-1">
            {displayCareConfig.icon}
          </div>
          <div>
            <h4 className="font-bold text-base md:text-lg">
              {actionRequired 
                ? `${actionTimeline} Veterinary Care Recommended` 
                : 'Continue Monitoring'
              }
            </h4>
            <p className="mt-1">
              {careRecommendation}
              {emergencyFactors?.isEmergency && ' EMERGENCY CARE REQUIRED.'}
            </p>
            
            {/* Last Assessment Info */}
            <p className="text-sm mt-2 opacity-80">
              {lastAssessmentDate 
                ? `Based on assessment from ${lastAssessmentDate.formatted} 
                  (${lastAssessmentDate.daysSince} ${lastAssessmentDate.daysSince === 1 ? 'day' : 'days'} ago)`
                : 'Assessment date not available'}
            </p>
          </div>
        </div>
        
        {/* Supporting Context */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Age Risk Context */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 flex items-center gap-2">
              <InfoOutlined sx={{ fontSize: 20 }} />
              Age Consideration
            </h4>
            <p className="text-blue-700 mt-1">
              {ageRiskMessage}
            </p>
            {ageInDays < 42 && severity >= 2 && (
              <p className="text-sm text-blue-800 mt-2 font-medium">
                Due to age, symptoms require more prompt attention.
              </p>
            )}
          </div>
          
          {/* Emergency Factors - Only shown when relevant */}
          {emergencyFactors?.isEmergency && (
            <div className="bg-red-50 border border-red-100 rounded-lg p-4">
              <h4 className="font-semibold text-red-800 flex items-center gap-2">
                <ErrorOutline sx={{ fontSize: 20 }} />
                Emergency Indicators
              </h4>
              <ul className="mt-1 space-y-1">
                {emergencySymptoms.map((symptom, index) => (
                  <li key={index} className="text-red-700 flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>{symptom}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Recent Symptoms */}
          {!emergencyFactors?.isEmergency && uriData.lastEntry && (
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                <AssignmentTurnedIn sx={{ fontSize: 20 }} />
                Recent Symptoms
              </h4>
              <ul className="mt-1 space-y-1">
                {uriData.lastEntry.symptoms.slice(0, 3).map((symptom, index) => (
                  <li key={index} className="text-gray-700 flex items-start gap-2">
                    <span className={`mt-1 ${
                      symptom.score >= 3 ? 'text-red-500' : 
                      symptom.score === 2 ? 'text-yellow-500' : 'text-green-500'
                    }`}>•</span>
                    <span>
                      {symptom.symptomType}: {URI_SEVERITY_LABELS[symptom.score] || 'Unknown'}
                    </span>
                  </li>
                ))}
                {uriData.lastEntry.symptoms.length > 3 && (
                  <li className="text-gray-700">
                    + {uriData.lastEntry.symptoms.length - 3} more symptoms
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
        
        {/* Action Steps */}
        <div className="mt-4 space-y-2">
          <h4 className="font-semibold text-gray-800">Recommended Actions</h4>
          
          {actionRequired && (
            <div className={`flex items-start gap-2 p-3 rounded-md ${displayCareConfig.bgColor}`}>
              <div className={displayCareConfig.textColor}>⚕️</div>
              <div>
                <p className={`font-medium ${displayCareConfig.textColor}`}>
                  {displayCareConfig.title === 'Emergency Care' 
                    ? 'Seek Emergency Veterinary Care' 
                    : 'Contact Your Veterinarian'
                  }
                </p>
                <p className={`text-sm ${displayCareConfig.textColor} mt-1`}>
                  {displayCareConfig.title === 'Emergency Care'
                    ? `${patientName} needs immediate veterinary attention for emergency treatment.`
                    : `Schedule a visit ${actionTimeline?.toLowerCase() || 'soon'} to evaluate ${patientName}'s condition.`
                  }
                </p>
              </div>
            </div>
          )}
          
          <div className="flex items-start gap-2 p-3 rounded-md bg-blue-50">
            <div className="text-blue-500">📋</div>
            <div>
              <p className="font-medium text-blue-800">Continue Documentation</p>
              <p className="text-sm text-blue-700 mt-1">
                Record all symptoms and any treatments given. Monitor changes in severity.
              </p>
            </div>
          </div>
          
          {!actionRequired && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-green-50">
              <div className="text-green-500">🔍</div>
              <div>
                <p className="font-medium text-green-800">Monitor Closely</p>
                <p className="text-sm text-green-700 mt-1">
                  Watch for any new symptoms or worsening of existing symptoms, especially breathing difficulties.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UriCareDecisionSupport;