/**
 * File: EntrySummary.tsx
 * Path: src/features/progress/components/common
 */

import React from 'react';
import WeightDisplay from '@/features/progress/components/weight/WeightDisplay';
import StoolDisplay from '@/features/progress/components/stool/StoolDisplay';
import UriDisplay from '@/features/progress/components/uri/UriDisplay';
import type { ProgressEntryUI, StoolEntryUI, UriEntryUI } from '@/types/core/progress';

interface EntrySummaryProps {
  entry: ProgressEntryUI;
  entries?: ProgressEntryUI[];
  isEditing?: boolean;
}

/**
 * Dynamic component that displays the summary of an entry based on its type
 */
const EntrySummary: React.FC<EntrySummaryProps> = ({ 
  entry, 
  entries = [], 
  isEditing = false 
}) => {
  if (!entry) {
    return <span className="text-sm font-medium text-muted-foreground">No entry data</span>;
  }

  // Select the appropriate display component based on entry type
  switch (entry.type) {
    case 'growth':
      return <WeightDisplay entry={entry} entries={entries} isEditing={isEditing} />;
    
    case 'stool':
      return <StoolDisplay entry={entry as StoolEntryUI} />;
    
    case 'uri':
      return <UriDisplay entry={entry as UriEntryUI} isEditing={isEditing} />;
    
    default:
      return <span className="text-sm font-medium">Entry recorded</span>;
  }
};

export default React.memo(EntrySummary);