/**
 * File: StoolDisplay.tsx
 * Path: src/features/progress/components/stool
 */

// src/features/progress/components/StoolDisplay.tsx

import React from 'react';
import type { StoolEntryUI } from '@/types/core/progress';
import { 
  STOOL_CONSISTENCY,
  STOOL_COLORS 
} from '@/domain/progress/stool/constants';

interface StoolDisplayProps {
  entry: StoolEntryUI;
}

// Define healthy consistency values (scores 2-4 are considered healthy)
const HEALTHY_CONSISTENCY = [2, 3, 4];

// Define healthy colors
const HEALTHY_COLORS = ['brown'];

const StoolDisplay: React.FC<StoolDisplayProps> = ({ entry }) => {
  // Show entry data even when editing
  if (!entry.consistency && !entry.color) {
    return (
      <div className="text-gray-500 text-sm">
        New Stool Entry
      </div>
    );
  }

  const consistencyLabel = STOOL_CONSISTENCY[entry.consistency]?.label || '';
  const colorLabel = STOOL_COLORS[entry.color]?.label || '';
  
  // Determine health status for consistency
  const isHealthyConsistency = HEALTHY_CONSISTENCY.includes(entry.consistency);
  const consistencyColorClass = isHealthyConsistency ? 
    'bg-green-100 text-green-700' : 
    'bg-amber-100 text-amber-700';
  
  // Determine health status for color
  const isHealthyColor = HEALTHY_COLORS.includes(entry.color);
  const colorColorClass = isHealthyColor ? 
    'bg-green-100 text-green-700' : 
    'bg-amber-100 text-amber-700';

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3">
      <div className="inline-flex flex-wrap gap-1.5">
        <span className={`px-2 py-1 rounded-full text-xs font-medium inline-block ${consistencyColorClass}`}>
          {consistencyLabel}
        </span>
        
        {colorLabel && (
          <span className={`px-2 py-1 rounded-full text-xs font-medium inline-block ${colorColorClass}`}>
            {colorLabel}
          </span>
        )}
      </div>
      
      {entry.quantity && (
        <span className="text-xs text-gray-500 mt-0.5 sm:mt-0">
          {entry.quantity.charAt(0).toUpperCase() + entry.quantity.slice(1)} amount
        </span>
      )}
    </div>
  );
};

export default StoolDisplay;