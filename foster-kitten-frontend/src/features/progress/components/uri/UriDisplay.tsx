/**
 * File: UriDisplay.tsx
 * Path: src/features/progress/components/uri
 */

import React from 'react';
import { ReportProblem } from '@mui/icons-material';
import type { UriEntryUI } from '@/types/core/progress';
import type { UriSeverityScore } from '@/domain/progress/uri/types';
import { Chip } from '@mui/material';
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
  // Show placeholder for entries being saved
  if (entry.isNew) {
    return (
      <div className="text-gray-500 text-sm italic">
        Entering URI ...
      </div>
    );
  }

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
          <Chip 
            label={getSeverityLabel(entry.highestScore)}
            variant="outlined"
            size="small"
            sx={{
              borderWidth: 2,
              // Apply severity-based colors - these would need to be mapped from your theme
              bgcolor: 'rgba(239, 68, 68, 0.1)',
              color: '#dc2626',
              borderColor: '#dc2626'
            }}
          />
        </div>
        
        {/* Symptom list - responsive layout */}
        <div className="flex-grow min-w-0">
          <div className="flex flex-wrap gap-1 text-sm">
            {entry.symptoms.map((symptom) => {
              // Get individual symptom severity color
              const symptomSeverityClasses = getSeverityColorClasses(symptom.score);
              
              return (
                <Chip 
                  key={symptom.symptomType}
                  label={getSymptomLabel(symptom.symptomType)}
                  variant="outlined"
                  size="small"
                  sx={{
                    fontSize: '0.75rem',
                    height: 24,
                    // Apply symptom severity colors - these would need to be mapped from your theme
                    bgcolor: 'rgba(239, 68, 68, 0.1)',
                    color: '#dc2626',
                    borderColor: '#dc2626'
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Veterinary care alert - shown below the symptoms */}
      {needsVetCare && (
        <div className="text-xs flex items-center mt-1.5 flex-wrap">
          <ReportProblem sx={{ fontSize: 12, mr: 0.5, flexShrink: 0, color: '#f59e0b' }} />
          <span className="text-amber-700 truncate">
            {careTimeframe ? `Vet care ${careTimeframe}` : 'Veterinary care recommended'}
          </span>
        </div>
      )}
    </div>
  );
};

export default UriDisplay;