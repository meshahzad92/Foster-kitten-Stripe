/**
 * File: SecondaryCategoriesList.tsx
 * Path: src/features/patient-records/components/sections/diagnoses
 */

import React from 'react';
import { Chip } from '@mui/material';
import { DiagnosisCategory } from '@/domain/diagnosis';
import { getCategoryColor } from '@/features/patient-records/utils/diagnosisUtils';

interface SecondaryCategoriesListProps {
  categories?: DiagnosisCategory[];
  className?: string;
  size?: 'small' | 'normal';
}

/**
 * Component for displaying secondary diagnosis categories as badges
 */
export const SecondaryCategoriesList: React.FC<SecondaryCategoriesListProps> = ({ 
  categories = [],
  className = '',
  size = 'normal'
}) => {
  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {categories.map((category) => (
        <Chip 
          key={category}
          label={category.charAt(0).toUpperCase() + category.slice(1)}
          variant="outlined" 
          size={size === 'small' ? 'small' : 'medium'}
          sx={{
            bgcolor: '#dbeafe',
            color: '#1e40af',
            borderColor: '#bfdbfe',
            fontSize: size === 'small' ? '0.75rem' : undefined
          }}
        />
      ))}
    </div>
  );
};

export default SecondaryCategoriesList;