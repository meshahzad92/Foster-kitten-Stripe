/**
 * File: WeightDisplay.tsx
 * Path: src/features/progress/components/weight
 */

import React from 'react';
import type { ProgressEntryUI, GrowthEntryUI } from '@/types/core/progress';
import { WEIGHT_CONSTANTS } from '@/features/progress/constants/weight';
import { weightAnalysisService } from '@/domain/progress/weight/WeightAnalysisService';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getGrowthStatusClasses } from '@/lib/theme';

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
  
  if (growthEntry.weight === undefined || growthEntry.weight === null) {
    return (
      <div className="text-muted-foreground text-sm">
        Weight not recorded
      </div>
    );
  }

  // Use the service to analyze the weight entry
  const analysis = weightAnalysisService.analyzeWeightEntry(growthEntry, entries);
  const { status, percentChange } = analysis;
  
  // Get the appropriate status classes using our theme utilities
  const statusClasses = getGrowthStatusClasses(status);
  
  return (
    <div className="flex flex-row items-center gap-2">
      <div className={cn("px-2 py-1 rounded-md text-sm font-medium", statusClasses)}>
        {growthEntry.weight.toFixed(1)} {growthEntry.weightUnit}
      </div>
      
      {percentChange !== null && Math.abs(percentChange) >= WEIGHT_CONSTANTS.WEIGHT_CHANGE_THRESHOLDS.SIGNIFICANT_CHANGE_PERCENT && (
        <span className="text-xs text-muted-foreground">
          ({percentChange > 0 ? '+' : ''}{percentChange.toFixed(1)}%)
        </span>
      )}
    </div>
  );
};

export default React.memo(WeightDisplay);