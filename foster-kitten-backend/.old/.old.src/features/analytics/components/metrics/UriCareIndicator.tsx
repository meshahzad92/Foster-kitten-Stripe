/**
 * File: UriCareIndicator.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriCareIndicator.tsx

import React, { useMemo } from 'react';
import { URI_CARE_RECOMMENDATIONS, URI_SEVERITY_LABELS, URI_AGE_RISK } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSeverityScore, UriCareRecommendation } from '@/domain/progress/uri/types';

/**
 * Component that visualizes the current veterinary care threshold based on URI severity
 */
const UriCareIndicator: React.FC<UriChartProps> = ({ uriData, ageInDays, patientName }) => {
  if (!uriData?.lastEntry) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Get care recommendation information
  const { careLevel, recommendation, highestScore, description } = useMemo(() => {
    // Get current highest score
    const score = uriData.lastEntry?.highestScore || 1;
    
    // Determine care recommendation
    const careRecommendation = uriData.lastEntry?.careRecommendation || 'monitor';
    const recommendationText = URI_CARE_RECOMMENDATIONS[careRecommendation] || '';
    
    // Get age risk level
    const getAgeRiskLevel = () => {
      if (ageInDays < 28) return URI_AGE_RISK['younger-than-4-weeks'];
      if (ageInDays < 42) return URI_AGE_RISK['4-5-weeks'];
      if (ageInDays < 56) return URI_AGE_RISK['6-8-weeks'];
      return URI_AGE_RISK['older-than-8-weeks'];
    };
    
    const ageRisk = getAgeRiskLevel();
    
    // Get description based on age risk and severity
    let description = '';
    if (score <= 1) {
      description = 'Monitoring recommended. Continue observing for changes in symptoms.';
    } else if (score === 2) {
      description = ageRisk.riskLevel === 'high'
        ? 'Due to young age, consider consulting a vet sooner rather than later.'
        : 'Veterinary care recommended within 1-2 days unless symptoms improve.';
    } else if (score === 3) {
      description = 'Seek veterinary care within 12-24 hours. Close monitoring required.';
    } else {
      description = 'Emergency veterinary care required immediately.';
    }
    
    return {
      careLevel: score,
      recommendation: recommendationText,
      highestScore: score,
      description
    };
  }, [uriData.lastEntry, ageInDays]);

  // Define care level display configuration
  const careLevelConfig = {
    1: {
      className: 'bg-green-100 border-green-400 text-green-800',
      label: 'Monitor',
      icon: '🔍',
      progressClass: 'bg-green-500',
      progress: 25
    },
    2: {
      className: 'bg-yellow-100 border-yellow-400 text-yellow-800',
      label: 'Vet Care Soon',
      icon: '⏰',
      progressClass: 'bg-yellow-500',
      progress: 50
    },
    3: {
      className: 'bg-orange-100 border-orange-400 text-orange-800',
      label: 'Urgent Vet Care',
      icon: '⚠️',
      progressClass: 'bg-orange-500', 
      progress: 75
    },
    4: {
      className: 'bg-red-100 border-red-400 text-red-800',
      label: 'Emergency',
      icon: '🚨',
      progressClass: 'bg-red-500',
      progress: 100
    }
  };

  // Get configuration for current care level
  const config = careLevelConfig[highestScore as keyof typeof careLevelConfig];

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">Veterinary Care Indicator</h3>
      </div>
      <div className="p-6">
        <div className="space-y-6">
          {/* Care level indicator */}
          <div className={`rounded-lg border p-4 ${config.className}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{config.icon}</span>
                <h4 className="text-lg font-semibold">{config.label}</h4>
              </div>
              <div className="bg-white bg-opacity-50 px-3 py-1 rounded-full text-sm font-medium">
                {URI_SEVERITY_LABELS[highestScore as UriSeverityScore]}
              </div>
            </div>
            
            <p className="mt-3 text-sm">{description}</p>
            
            <div className="mt-4">
              <p className="text-xs mb-1 font-medium">Care Level</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${config.progressClass}`}
                  style={{ width: `${config.progress}%` }}
                />
              </div>
            </div>
          </div>
          
          {/* Age-specific recommendations */}
          <div className="text-sm space-y-2">
            <h4 className="font-medium">Age-Specific Information</h4>
            <div className="bg-gray-50 p-3 rounded-md">
              {ageInDays < 28 ? (
                <p className="text-red-600">
                  <span className="font-medium">High Risk Age Group:</span> Kittens under 4 weeks are at highest risk and may need more aggressive treatment.
                </p>
              ) : ageInDays < 42 ? (
                <p className="text-amber-600">
                  <span className="font-medium">Moderate Risk Age Group:</span> Kittens 4-5 weeks old require close monitoring for URI symptoms.
                </p>
              ) : ageInDays < 56 ? (
                <p className="text-yellow-600">
                  <span className="font-medium">Lower Risk Age Group:</span> Kittens 6-8 weeks should be monitored, but are generally less vulnerable.
                </p>
              ) : (
                <p className="text-blue-600">
                  <span className="font-medium">Standard Risk:</span> Cats older than 8 weeks typically have more developed immune systems.
                </p>
              )}
            </div>
          </div>
          
          {/* Care actions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Recommended Actions</h4>
            
            <div className="space-y-2">
              {highestScore >= 2 && (
                <div className="flex items-start gap-2 p-2 rounded-md bg-yellow-50">
                  <div className="text-yellow-500 mt-0.5">⚕️</div>
                  <div className="text-sm">
                    <p className="font-medium text-yellow-800">Veterinary Care</p>
                    <p className="text-yellow-700">{recommendation}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-start gap-2 p-2 rounded-md bg-blue-50">
                <div className="text-blue-500 mt-0.5">📋</div>
                <div className="text-sm">
                  <p className="font-medium text-blue-800">Documentation</p>
                  <p className="text-blue-700">Continue recording all symptoms and any treatments given.</p>
                </div>
              </div>
              
              {highestScore >= 3 && (
                <div className="flex items-start gap-2 p-2 rounded-md bg-red-50">
                  <div className="text-red-500 mt-0.5">🚨</div>
                  <div className="text-sm">
                    <p className="font-medium text-red-800">Urgent Care Needed</p>
                    <p className="text-red-700">Do not wait if symptoms worsen or kitten becomes lethargic.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UriCareIndicator;