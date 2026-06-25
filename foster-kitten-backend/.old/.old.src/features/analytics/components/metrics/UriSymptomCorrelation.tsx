/**
 * File: UriSymptomCorrelation.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriSymptomCorrelation.tsx

import React, { useMemo } from 'react';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSymptomType } from '@/domain/progress/uri/types';

interface CorrelationData {
  symptom1: UriSymptomType;
  symptom2: UriSymptomType;
  correlation: number;
  cooccurrences: number;
  totalEntries: number;
}

/**
 * Component that visualizes correlation between different URI symptoms
 * to help caregivers understand which symptoms tend to occur together
 */
const UriSymptomCorrelation: React.FC<UriChartProps> = ({ uriData }) => {
  if (!uriData?.entries?.length || uriData.entries.length < 3) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">
          {!uriData?.entries?.length 
            ? "No URI data available" 
            : "At least 3 entries are needed to calculate symptom correlations"}
        </p>
      </div>
    );
  }

  // Calculate symptom correlations
  const correlationData = useMemo(() => {
    const entries = uriData.entries;
    const totalEntries = entries.length;
    
    // Track which symptoms appear in each entry
    const symptomPresence = Object.fromEntries(
      Object.keys(URI_SYMPTOMS).map(symptom => [symptom as UriSymptomType, []])
    ) as unknown as Record<UriSymptomType, boolean[]>;
    
    // Collect all unique symptom types
    const allSymptomTypes = new Set<UriSymptomType>();
    
    // Process each entry to build presence matrix
    entries.forEach(entry => {
      // Get symptoms present in this entry
      const symptomsInEntry = new Set(entry.symptoms.map(s => s.symptomType));
      
      // Update presence record for each symptom type
      symptomsInEntry.forEach(symptom => {
        allSymptomTypes.add(symptom);
        
        if (!symptomPresence[symptom]) {
          symptomPresence[symptom] = Array(totalEntries).fill(false);
        }
      });
      
      // Mark present symptoms for this entry
      allSymptomTypes.forEach(symptomType => {
        const entryIndex = entries.indexOf(entry);
        if (!symptomPresence[symptomType]) {
          symptomPresence[symptomType] = Array(totalEntries).fill(false);
        }
        symptomPresence[symptomType][entryIndex] = symptomsInEntry.has(symptomType);
      });
    });
    
    // Calculate correlations between all symptom pairs
    const correlations: CorrelationData[] = [];
    const symptomTypes = Array.from(allSymptomTypes);
    
    for (let i = 0; i < symptomTypes.length; i++) {
      for (let j = i + 1; j < symptomTypes.length; j++) {
        const symptom1 = symptomTypes[i];
        const symptom2 = symptomTypes[j];
        
        const presenceA = symptomPresence[symptom1];
        const presenceB = symptomPresence[symptom2];
        
        // Count occurrences
        let countA = 0;
        let countB = 0;
        let countBoth = 0;
        
        for (let k = 0; k < totalEntries; k++) {
          if (presenceA[k]) countA++;
          if (presenceB[k]) countB++;
          if (presenceA[k] && presenceB[k]) countBoth++;
        }
        
        // Calculate correlation (simple co-occurrence measure)
        // Using Jaccard similarity: intersection / union
        const union = countA + countB - countBoth;
        const correlation = union > 0 ? countBoth / union : 0;
        
        correlations.push({
          symptom1,
          symptom2,
          correlation,
          cooccurrences: countBoth,
          totalEntries
        });
      }
    }
    
    // Sort by correlation (highest first)
    return correlations.sort((a, b) => b.correlation - a.correlation);
  }, [uriData.entries]);

  // Get top correlations to display (limited to 6 for readability)
  const topCorrelations = correlationData.slice(0, 6);
  
  // Helper to get a color intensity based on correlation value
  const getCorrelationColor = (correlation: number) => {
    // Create a color between light blue (low) and dark blue (high)
    const intensity = Math.floor((correlation * 0.8 + 0.2) * 255); // Scale to 20%-100% range
    return `rgba(49, 130, 206, ${correlation.toFixed(2)})`;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">Symptom Correlation Patterns</h3>
      </div>
      <div className="p-4">
        <div className="space-y-1 mb-4">
          <p className="text-sm text-gray-600">
            This visualization shows which URI symptoms tend to occur together, helping you anticipate potential symptom developments.
          </p>
        </div>
        
        {topCorrelations.length > 0 ? (
          <div className="space-y-3 mt-4">
            {topCorrelations.map((correlation, index) => {
              const symptom1Name = URI_SYMPTOMS[correlation.symptom1]?.label || correlation.symptom1;
              const symptom2Name = URI_SYMPTOMS[correlation.symptom2]?.label || correlation.symptom2;
              const correlationPercent = Math.round(correlation.correlation * 100);
              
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
          </div>
        ) : (
          <p className="text-center text-gray-500 my-8">No significant correlations found</p>
        )}
        
        {topCorrelations.length > 0 && (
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
                (c.symptom1 === 'appetite' && c.correlation > 0.6)) && (
                <li>
                  Changes in appetite strongly correlating with other symptoms may indicate pain or respiratory distress.
                </li>
              )}
              
              <li>
                Watch for new symptoms that commonly occur with existing ones to catch developing issues early.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default UriSymptomCorrelation;