/**
 * File: UriSymptomInsightsView.tsx
 * Path: src/features/analytics/components/metrics/symptom-modules
 */

// src/features/analytics/components/metrics/symptom-modules/UriSymptomInsightsView.tsx

import React from 'react';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import type { UriSymptomType } from '@/domain/progress/uri/types';
import type { UriChartProps } from '../../../types/uri';

interface UriSymptomInsightsViewProps {
  insights: Array<{ 
    type: 'warning' | 'info' | 'success'; 
    text: string 
  }>;
  allSymptoms: UriSymptomType[];
  latestActiveSymptoms: UriSymptomType[];
  symptomTrends: Record<UriSymptomType, 'improving' | 'worsening' | 'stable' | 'new'>;
  ageInDays: number;
  uriData: UriChartProps['uriData'];
  getTrendStyle: (trend: string) => { text: string; color: string };
}

export const UriSymptomInsightsView: React.FC<UriSymptomInsightsViewProps> = ({
  insights,
  allSymptoms,
  latestActiveSymptoms,
  symptomTrends,
  ageInDays,
  uriData,
  getTrendStyle
}) => {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Detailed analysis of URI symptoms, trends, and recommendations
      </p>
      
      {/* All Insights */}
      <div className="space-y-3 mt-2">
        {insights.map((insight, index) => (
          <div 
            key={index} 
            className={`p-3 rounded-lg border ${
              insight.type === 'warning' ? 'bg-amber-50 border-amber-200' :
              insight.type === 'success' ? 'bg-green-50 border-green-200' :
              'bg-blue-50 border-blue-200'
            }`}
          >
            <p className={`text-sm ${
              insight.type === 'warning' ? 'text-amber-700' :
              insight.type === 'success' ? 'text-green-700' :
              'text-blue-700'
            }`}>
              {insight.text}
            </p>
          </div>
        ))}
      </div>
      
      {/* Symptom Details Table */}
      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Symptom Analysis</h4>
        <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-2 text-xs font-medium text-gray-600 text-left">Symptom</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-600 text-left">Status</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-600 text-left">Trend</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-600 text-left">Frequency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {allSymptoms.map(symptomType => {
                const label = URI_SYMPTOMS[symptomType]?.label || symptomType;
                const isActive = latestActiveSymptoms.includes(symptomType);
                const trend = symptomTrends[symptomType] || 'none';
                const { text, color } = getTrendStyle(trend);
                const frequency = uriData.entries.filter(entry => 
                  entry.symptoms.some(s => s.symptomType === symptomType)
                ).length;
                const frequencyPercent = Math.round((frequency / uriData.entries.length) * 100);
                
                return (
                  <tr key={symptomType} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-xs font-medium text-gray-800">{label}</td>
                    <td className="px-4 py-2 text-xs">
                      <span className={`px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-xs">
                      <span className={`${color} font-medium`}>{text}</span>
                    </td>
                    <td className="px-4 py-2 text-xs text-gray-600">
                      {frequency} entries ({frequencyPercent}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Age-specific recommendations */}
      <div className="mt-4 p-3 bg-violet-50 rounded-lg border border-violet-200">
        <h4 className="text-sm font-medium text-violet-700">Age-Specific Recommendations</h4>
        <p className="text-xs text-violet-600 mt-1">
          {ageInDays < 28 ? (
            "Kittens under 4 weeks require daily monitoring and prompt care for any URI symptoms."
          ) : ageInDays < 42 ? (
            "Kittens 4-5 weeks old need close monitoring and earlier intervention for URI symptoms."
          ) : ageInDays < 56 ? (
            "Kittens 6-8 weeks old still need careful URI monitoring but have somewhat stronger immune systems."
          ) : (
            "Cats over 8 weeks typically have more developed immune systems but should still be monitored for URI symptoms."
          )}
        </p>
      </div>
    </div>
  );
};