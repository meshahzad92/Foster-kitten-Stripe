/**
 * File: UriSymptomCorrelationView.tsx
 * Path: src/features/analytics/components/metrics/symptom-modules
 */

// src/features/analytics/components/metrics/symptom-modules/UriSymptomCorrelationView.tsx

import React from 'react';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import type { UriSymptomType } from '@/domain/progress/uri/types';

interface UriSymptomCorrelationViewProps {
  hasEnoughData: boolean;
  topCorrelations: Array<{
    symptom1: UriSymptomType;
    symptom2: UriSymptomType;
    correlation: number;
    cooccurrences: number;
    totalEntries: number;
  }>;
}

export const UriSymptomCorrelationView: React.FC<UriSymptomCorrelationViewProps> = ({
  hasEnoughData,
  topCorrelations
}) => {
  return (
    <div className="space-y-4">
      {hasEnoughData ? (
        <>
          <p className="text-sm text-gray-600">
            This visualization shows which URI symptoms tend to occur together, helping you anticipate potential symptom development patterns.
          </p>
          
          <div className="space-y-3 mt-4">
            {topCorrelations.length > 0 ? (
              <>
                {topCorrelations.map((correlation, index) => {
                  const symptom1Name = URI_SYMPTOMS[correlation.symptom1]?.label || correlation.symptom1;
                  const symptom2Name = URI_SYMPTOMS[correlation.symptom2]?.label || correlation.symptom2;
                  const correlationPercent = Math.round(correlation.correlation * 100);
                  
                  // Get color based on correlation strength
                  const getCorrelationColor = (correlation: number) => {
                    const intensity = Math.floor((correlation * 0.8 + 0.2) * 255);
                    return `rgba(49, 130, 206, ${correlation.toFixed(2)})`;
                  };
                  
                  return (
                    <div key={index} className="border border-gray-100 rounded-lg overflow-hidden">
                      <div className="flex items-center">
                        <div 
                          className="h-full w-2" 
                          style={{ backgroundColor: getCorrelationColor(correlation.correlation) }}
                        />
                        <div className="p-3 flex-grow">
                          <div className="flex justify-between items-center mb-1">
                            <div className="font-medium text-gray-800 text-sm">
                              {symptom1Name} + {symptom2Name}
                            </div>
                            <div className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800 font-medium">
                              {correlationPercent}% correlation
                            </div>
                          </div>
                          
                          <div className="h-2 bg-gray-100 rounded-full mt-1">
                            <div 
                              className="h-2 rounded-full bg-blue-500"
                              style={{ width: `${correlationPercent}%` }}
                            />
                          </div>
                          
                          <p className="text-xs text-gray-600 mt-2">
                            Appeared together in {correlation.cooccurrences} of {correlation.totalEntries} entries
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                <div className="mt-6 text-sm bg-blue-50 p-3 rounded-md">
                  <h4 className="font-medium text-blue-900">Clinical Insights</h4>
                  <ul className="list-disc list-inside text-xs text-blue-800 mt-1 space-y-1">
                    {topCorrelations.some(c => 
                      (c.symptom1 === 'breathing' && c.symptom2 === 'lethargy') || 
                      (c.symptom1 === 'lethargy' && c.symptom2 === 'breathing')) && (
                      <li>
                        Breathing difficulties and lethargy occurring together can indicate more serious infection requiring prompt veterinary care.
                      </li>
                    )}
                    
                    {topCorrelations.some(c => 
                      (c.symptom1 === 'eyeDischarge' && c.symptom2 === 'nasalDischarge') || 
                      (c.symptom1 === 'nasalDischarge' && c.symptom2 === 'eyeDischarge')) && (
                      <li>
                        Eye and nasal discharge together often indicates viral URI rather than just bacterial conjunctivitis.
                      </li>
                    )}
                    
                    {topCorrelations.some(c => 
                      (c.symptom1 === 'appetite' || c.symptom2 === 'appetite') && 
                      c.correlation > 0.4) && (
                      <li>
                        Changes in appetite strongly correlating with other symptoms may indicate pain or respiratory distress.
                      </li>
                    )}
                    
                    <li>
                      Watch for new symptoms that commonly occur with existing ones to catch developing issues early.
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <p className="text-center text-gray-500 my-8">No significant correlations found</p>
            )}
          </div>
        </>
      ) : (
        <div className="bg-blue-50 p-6 rounded-lg text-center">
          <p className="text-blue-700">
            At least 3 entries are needed to calculate symptom correlations
          </p>
        </div>
      )}
    </div>
  );
};