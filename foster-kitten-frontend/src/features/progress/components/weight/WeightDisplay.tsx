/**
 * File: WeightDisplay.tsx
 * Path: src/features/progress/components/weight
 */

import React from 'react';
import type { ProgressEntryUI, GrowthEntryUI } from '@/types/core/progress';
import { WEIGHT_CONSTANTS } from '@/features/progress/constants/weight';
import { weightAnalysisService } from '@/domain/progress/weight/WeightAnalysisService';
import { Chip } from '@mui/material';
import { cn } from '@/lib/utils';
import { getGrowthStatusClasses } from '@/lib/theme';
import { useWeightUnit } from '../../context/WeightUnitContext';
import { formatWeight, convertWeight } from '@/domain/progress/weight/unitConversion';

interface WeightDisplayProps {
  entry: ProgressEntryUI | null | undefined;
  entries?: ProgressEntryUI[];
  isEditing?: boolean;
}

export type WeightStatus = 'same' | 'increase' | 'decrease' | 'editing' | 'earliest';

const WeightDisplay: React.FC<WeightDisplayProps> = ({ 
  entry, 
  entries = [],
  isEditing = false
}) => {
  // Get the current weight unit preference
  const { weightUnit: displayUnit } = useWeightUnit();
  if (!entry) {
    return (
      <div className="text-muted-foreground text-sm">
        No entry data available
      </div>
    );
  }

  if (entry.type !== 'growth') {
    return (
      <div className="text-muted-foreground text-sm">
        No weight data available
      </div>
    );
  }

  const growthEntry = entry as GrowthEntryUI;
  
  // If we're editing or this is a new entry, don't show "Weight not recorded" message
  // as the user is in the process of entering the data
  if ((growthEntry.weight === undefined || growthEntry.weight === null) && !isEditing && !growthEntry.isNew) {
    return (
      <div className="text-muted-foreground text-sm">
        Weight not recorded
      </div>
    );
  }
  
  // For entries that are new or being edited with no weight yet, show a placeholder
  // Using a more subtle style when in editing mode to avoid duplicate headings
  if ((growthEntry.weight === undefined || growthEntry.weight === null) && (isEditing || growthEntry.isNew)) {
    return (
      <div className="text-gray-400 text-sm italic">
        {isEditing ? "" : "Processing..."}
      </div>
    );
  }

  // Ensure weight is a valid number before analysis
  const isValidWeight = 
    growthEntry.weight !== null && 
    growthEntry.weight !== undefined && 
    !isNaN(growthEntry.weight) &&
    typeof growthEntry.weight === 'number';

  if (!isValidWeight) {
    return (
      <div className="text-muted-foreground text-sm">
        Invalid weight data
      </div>
    );
  }
  
  // Use the service to analyze the weight entry
  const analysis = weightAnalysisService.analyzeWeightEntry(growthEntry, entries);
  const { status, percentChange } = analysis;
  
  // Get the appropriate status classes using our theme utilities
  const statusClasses = getGrowthStatusClasses(status);
  
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3">
      <div className="inline-flex items-center gap-2">
        <Chip 
          label={formatWeight(
            convertWeight(growthEntry.weight!, growthEntry.weightUnit, displayUnit),
            displayUnit
          )}
          variant="outlined" 
          size="small"
          sx={{
            borderWidth: 2,
            // Apply status-based colors - these would need to be mapped from your theme
            bgcolor: 'rgba(34, 197, 94, 0.1)',
            color: '#16a34a',
            borderColor: '#16a34a'
          }}
        />
        
        {percentChange !== null && Math.abs(percentChange) >= WEIGHT_CONSTANTS.WEIGHT_CHANGE_THRESHOLDS.SIGNIFICANT_CHANGE_PERCENT && (
          <span className="text-xs text-muted-foreground">
            ({percentChange > 0 ? '+' : ''}{percentChange.toFixed(1)}%)
          </span>
        )}
      </div>
      
      {/* Date display removed to eliminate duplication */}
    </div>
  );
};

export default React.memo(WeightDisplay);