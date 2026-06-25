/**
 * File: UriAgeAdjustedSeverity.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriAgeAdjustedSeverity.tsx

import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  Legend
} from 'recharts';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS, URI_AGE_RISK } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSeverityScore } from '@/domain/progress/uri/types';

/**
 * Component that displays an age-adjusted URI severity score
 * to account for increased risk in younger kittens
 */
const UriAgeAdjustedSeverity: React.FC<UriChartProps> = ({ uriData, ageInDays, patientName }) => {
  if (!uriData?.lastEntry) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Calculate age-adjusted severity scores
  const { adjustedScores, ageRiskFactor, interventionThreshold } = useMemo(() => {
    // Determine age risk factor based on age groups in URI_AGE_RISK
    let riskFactor = 1.0; // default multiplier
    
    if (ageInDays < 28) { // younger than 4 weeks
      riskFactor = 1.5; // 50% increase in severity due to high risk
    } else if (ageInDays < 42) { // 4-5 weeks
      riskFactor = 1.3; // 30% increase
    } else if (ageInDays < 56) { // 6-8 weeks
      riskFactor = 1.15; // 15% increase
    }
    
    // Get the latest entry for calculations
    const latestEntry = uriData.lastEntry;
    
    // Calculate adjusted scores for each symptom
    const adjustedScores = latestEntry?.symptoms.map(symptom => {
      const baseScore = symptom.score;
      const adjustedScore = Math.min(4, baseScore * riskFactor); // Cap at 4 (emergency)
      
      return {
        symptomType: symptom.symptomType,
        name: URI_SYMPTOMS[symptom.symptomType]?.label || symptom.symptomType,
        baseScore,
        adjustedScore,
        difference: adjustedScore - baseScore
      };
    });
    
    // Sort by adjusted score (highest first)
    adjustedScores?.sort((a, b) => b.adjustedScore - a.adjustedScore);
    
    // The intervention threshold is when adjusted score reaches 2 (need for vet care)
    const interventionThreshold = 2;
    
    return { adjustedScores, ageRiskFactor: riskFactor, interventionThreshold };
  }, [uriData.lastEntry, ageInDays]);

  // Get the highest base and adjusted scores
  const highestBaseScore = Math.max(...(adjustedScores ?? []).map(s => s.baseScore));
  const highestAdjustedScore = Math.max(...(adjustedScores ?? []).map(s => s.adjustedScore));
  
  // Determine if age adjustment changes care recommendations
  const careRecommendationChanged = 
    highestBaseScore < interventionThreshold && 
    highestAdjustedScore >= interventionThreshold;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">Age-Adjusted URI Severity</h3>
      </div>
      <div className="p-4 space-y-4">
        {/* Age risk information */}
        <div className="bg-blue-50 p-3 rounded-md">
          <p className="text-sm text-blue-800">
            <span className="font-medium">Age Risk Factor: {ageRiskFactor.toFixed(1)}x</span> - Severity scores are adjusted by this factor due to {patientName}'s age ({ageInDays} days).
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Younger kittens are at higher risk for URI complications and may need veterinary care at lower symptom severity.
          </p>
        </div>
        
        {/* Bar chart comparing base and adjusted scores */}
        <div className="h-[300px] w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={adjustedScores}
              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
              barSize={20}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                domain={[0, 4]}
                ticks={[0, 1, 2, 3, 4]}
                tickFormatter={(value) => value === 0 ? '0' : URI_SEVERITY_LABELS[value as UriSeverityScore] || value}
              />
              <Tooltip
                formatter={(value, name) => {
                  if (name === 'baseScore') return [URI_SEVERITY_LABELS[value as UriSeverityScore] || value, 'Base Severity'];
                  if (name === 'adjustedScore' && typeof value === 'number') return [value.toFixed(1), 'Age-Adjusted Severity'];
                  return [value, name];
                }}
              />
              <Legend />
              
              {/* Reference line for veterinary care threshold */}
              <ReferenceLine 
                y={interventionThreshold} 
                stroke="#f59e0b" 
                strokeWidth={2}
                strokeDasharray="5 5"
                label={{
                  value: 'Vet Care Threshold',
                  position: 'right',
                  fill: '#d97706',
                  fontSize: 12
                }}
              />
              
              <Bar 
                dataKey="baseScore" 
                name="Base Severity" 
                fill="#8884d8" 
              />
              <Bar 
                dataKey="adjustedScore" 
                name="Age-Adjusted Severity" 
                fill="#f87171"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        {/* Care recommendation alerts */}
        {careRecommendationChanged && (
          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mt-2">
            <p className="text-amber-800 font-medium">
              Age-Adjusted Care Alert
            </p>
            <p className="text-sm text-amber-700 mt-1">
              While base severity scores suggest monitoring only, {patientName}'s young age increases the risk. Consider veterinary consultation if symptoms persist or worsen.
            </p>
          </div>
        )}
        
        {/* Explanation */}
        <div className="mt-2 text-sm text-gray-600">
          <p>
            This chart displays both the standard severity scores (blue) and the age-adjusted scores (red) for each symptom. The yellow line indicates the threshold for veterinary intervention.
          </p>
          <p className="mt-1">
            <span className="font-medium">How to use:</span> When age-adjusted scores exceed the threshold line, consider veterinary care even if the standard scores suggest monitoring only.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UriAgeAdjustedSeverity;