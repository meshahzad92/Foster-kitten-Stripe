/**
 * File: StoolDisplay.tsx
 * Path: src/features/progress/components/stool
 */

// src/features/progress/components/StoolDisplay.tsx

import React from 'react';
import type { ProgressEntryUI, StoolEntryUI } from '@/types/core/progress';
import { 
  STOOL_CONSISTENCY,
  STOOL_COLORS 
} from '@/domain/progress/stool/constants';
import { getStoolHealthStatusClasses } from '@/lib/theme';
import { Chip } from '@mui/material';
import { cn } from '@/lib/utils';

interface StoolDisplayProps {
  entry: ProgressEntryUI;
  isEditing?: boolean;
}

// Define healthy consistency values (scores 2-4 are considered healthy)
const HEALTHY_CONSISTENCY = [2, 3, 4];

// Define healthy colors
const HEALTHY_COLORS = ['brown'];

const StoolDisplay: React.FC<StoolDisplayProps> = ({ entry, isEditing = false }) => {
  // Type check and cast
  if (entry.type !== 'stool') {
    return (
      <div className="text-gray-500 text-sm">
        Not a stool entry
      </div>
    );
  }

  const stoolEntry = entry as StoolEntryUI;
  
  // For entries being saved (new entries), show a placeholder
  if (stoolEntry.isNew) {
    return (
      <div className="text-gray-500 text-sm italic">
        Entering Stool ...
      </div>
    );
  }

  // Show entry data even when editing
  if (!stoolEntry.consistency && !stoolEntry.color) {
    return (
      <div className="text-gray-500 text-sm">
        New Stool Entry
      </div>
    );
  }

  const consistencyLabel = STOOL_CONSISTENCY[stoolEntry.consistency]?.label || '';
  const colorLabel = STOOL_COLORS[stoolEntry.color]?.label || '';
  
  // Determine health status for consistency
  const isHealthyConsistency = HEALTHY_CONSISTENCY.includes(stoolEntry.consistency);
  const consistencyColorClass = getStoolHealthStatusClasses(isHealthyConsistency ? 'healthy' : 'unhealthy');
  
  // Determine health status for color
  const isHealthyColor = HEALTHY_COLORS.includes(stoolEntry.color);
  const colorColorClass = getStoolHealthStatusClasses(isHealthyColor ? 'healthy' : 'unhealthy');

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3">
      <div className="inline-flex flex-wrap gap-1.5">
        <Chip 
          label={consistencyLabel}
          variant="outlined" 
          size="small"
          sx={{
            borderWidth: 2,
            // Apply the color classes through sx if needed
            ...(isHealthyConsistency ? {
              borderColor: '#10b981',
              bgcolor: '#d1fae5',
              color: '#065f46'
            } : {
              borderColor: '#ef4444',
              bgcolor: '#fee2e2',
              color: '#991b1b'
            })
          }}
        />
        
        {colorLabel && (
          <Chip 
            label={colorLabel}
            variant="outlined" 
            size="small"
            sx={{
              borderWidth: 2,
              // Apply the color classes through sx if needed
              ...(isHealthyColor ? {
                borderColor: '#10b981',
                bgcolor: '#d1fae5',
                color: '#065f46'
              } : {
                borderColor: '#ef4444',
                bgcolor: '#fee2e2',
                color: '#991b1b'
              })
            }}
          />
        )}
      </div>
      
      {/* Date display removed to eliminate duplication */}
    </div>
  );
};

export default StoolDisplay;