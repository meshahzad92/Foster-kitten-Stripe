/**
 * File: UriDisplay.tsx
 * Path: src/features/progress/components/uri
 */

import React from 'react';
import { BadgeAlert } from 'lucide-react';
import type { UriEntryUI } from '@/types/core/progress';
import type { UriSeverityScore } from '@/domain/progress/uri/types';
import {
  getSeverityLabel,
  getSymptomLabel,
  requiresVeterinaryCare,
  getVeterinaryCareTimeframe,
  getSeverityColorClasses
} from '@/features/progress/utils/uri/uriUtils';

interface UriDisplayProps {
  entry: UriEntryUI;
  isEditing?: boolean;
}

const UriDisplay: React.FC<UriDisplayProps> = ({ entry, isEditing = false }) => {
  // Show placeholder for new or empty entries
  if (!entry.symptoms || entry.symptoms.length === 0) {
    return (
      <div className="text-gray-500 text-sm">
        New URI entry
      </div>
    );
  }

  // Get class names for severity level (based on highest severity)
  const severityClasses = getSeverityColorClasses(entry.highestScore);
  
  // Determine if veterinary care is needed
  const needsVetCare = requiresVeterinaryCare(entry);
  const careTimeframe = getVeterinaryCareTimeframe(entry);

  return (
    <div className="flex flex-col w-full">
      {/* Severity indicator and symptoms list */}
      <div className="flex flex-col sm:flex-row sm:items-center w-full">
        {/* Severity indicator */}
        <div className="mb-2 sm:mb-0 sm:mr-3 flex-none">
          <div 
            className={`inline-block rounded-full py-1 px-2 text-xs font-medium ${severityClasses.bg} ${severityClasses.text}`}
          >
            {getSeverityLabel(entry.highestScore)}
          </div>
        </div>
        
        {/* Symptom list - responsive layout */}
        <div className="flex-grow min-w-0">
          <div className="flex flex-wrap gap-1 text-sm">
            {entry.symptoms.map((symptom, index) => {
              // Get individual symptom severity color
              const symptomSeverityClasses = getSeverityColorClasses(symptom.score);
              
              return (
                <span 
                  key={symptom.symptomType} 
                  className={`inline-flex items-center mr-1 px-1.5 py-0.5 rounded border ${symptomSeverityClasses.border} ${symptomSeverityClasses.bg} bg-opacity-20`}
                >
                  {getSymptomLabel(symptom.symptomType)}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Veterinary care alert - shown below the symptoms */}
      {needsVetCare && (
        <div className="text-xs flex items-center mt-1.5 flex-wrap">
          <BadgeAlert className="h-3 w-3 mr-1 flex-shrink-0 text-amber-500" />
          <span className="text-amber-700 truncate">
            {careTimeframe ? `Vet care ${careTimeframe}` : 'Veterinary care recommended'}
          </span>
        </div>
      )}
    </div>
  );
};

export default UriDisplay;