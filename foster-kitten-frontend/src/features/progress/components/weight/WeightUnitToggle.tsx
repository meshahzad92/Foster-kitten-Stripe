/**
 * File: WeightUnitToggle.tsx
 * Path: src/features/progress/components/weight/WeightUnitToggle.tsx
 * 
 * A toggle component for switching between weight units
 */

import React from 'react';
import { ToggleButton, ToggleButtonGroup, Box } from '@mui/material';
import { useWeightUnit } from '../../context/WeightUnitContext';
import type { WeightUnit } from '@/domain/progress/weight/unitConversion';

interface WeightUnitToggleProps {
  className?: string;
}

const WeightUnitToggle: React.FC<WeightUnitToggleProps> = ({ className = '' }) => {
  const { weightUnit, setWeightUnit } = useWeightUnit();

  const handleUnitChange = (
    event: React.MouseEvent<HTMLElement>,
    newUnit: WeightUnit | null,
  ) => {
    if (newUnit !== null) {
      setWeightUnit(newUnit);
    }
  };

  return (
    <Box sx={{ width: 128 }}>
      <ToggleButtonGroup
        value={weightUnit}
        exclusive
        onChange={handleUnitChange}
        aria-label="weight unit"
        fullWidth
        sx={{
          height: 48,
          backgroundColor: '#ede9fe',
          borderRadius: 3,
          p: 0.5,
          '& .MuiToggleButton-root': {
            flex: 1,
            py: 1.5,
            border: 'none',
            borderRadius: 2.5,
            fontSize: '0.875rem',
            fontWeight: 600,
            textTransform: 'none',
            color: '#7c3aed',
            '&.Mui-selected': {
              backgroundColor: '#7c3aed',
              color: 'white',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
              '&:hover': {
                backgroundColor: '#6d28d9'
              }
            },
            '&:not(.Mui-selected)': {
              backgroundColor: 'transparent',
              '&:hover': {
                backgroundColor: '#ddd6fe',
                color: '#6d28d9'
              }
            }
          }
        }}
      >
        <ToggleButton value="oz" aria-label="ounces">
          oz
        </ToggleButton>
        <ToggleButton value="g" aria-label="grams">
          g
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
};

export default WeightUnitToggle;