/**
 * File: ActiveFilters.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/ActiveFilters.tsx

import React from 'react';
import { Box, Chip, Typography, Button, Stack, Paper } from '@mui/material';
import { Close as X } from '@mui/icons-material';
import type { PatientFilter } from '@/features/patient-records/types/filters';

interface ActiveFiltersProps {
  filters: PatientFilter;
  searchTerm: string;
  onRemoveFilter: (filterKey: string, value?: string) => void;
  onClearAll: () => void;
}

const ActiveFilters: React.FC<ActiveFiltersProps> = ({
  filters,
  searchTerm,
  onRemoveFilter,
  onClearAll
}) => {
  // Helper to format weight values
  const formatWeight = (value: number | undefined) => {
    return value !== undefined ? `${value} oz` : '';
  };

  // Helper to format age values (display weeks for better readability)
  const formatAge = (days: number | undefined) => {
    if (days === undefined) return '';
    
    if (days < 7) {
      return `${days} days`;
    } else {
      const weeks = Math.floor(days / 7);
      const remainingDays = days % 7;
      
      if (remainingDays === 0) {
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
      } else {
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}, ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'}`;
      }
    }
  };

  // Count total active filters
  const activeFilterCount = 
    (searchTerm ? 1 : 0) + 
    filters.status.length +
    (filters.ageRange.min !== undefined ? 1 : 0) +
    (filters.ageRange.max !== undefined ? 1 : 0) +
    (filters.weightRange.min !== undefined ? 1 : 0) +
    (filters.weightRange.max !== undefined ? 1 : 0);

  if (activeFilterCount === 0) {
    return null;
  }

  return (
    <Paper 
      sx={{ 
        bgcolor: '#faf5ff', 
        p: 2, 
        borderRadius: 2,
        border: '2px solid #e9d5ff'
      }}
    >
      <Stack 
        direction="row" 
        spacing={1} 
        flexWrap="wrap" 
        alignItems="center"
        sx={{ gap: 1 }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary' }}>
          Active filters:
        </Typography>
        
        {/* Search filter */}
        {searchTerm && (
          <Chip
            label={`Search: ${searchTerm}`}
            onDelete={() => onRemoveFilter('search')}
            deleteIcon={<X />}
            size="small"
            sx={{
              bgcolor: 'white',
              border: '1px solid #7c3aed',
              '& .MuiChip-deleteIcon': {
                color: '#7c3aed',
                '&:hover': {
                  color: '#6d28d9'
                }
              }
            }}
          />
        )}
        
        {/* Status filters */}
        {filters.status.map((status) => (
          <Chip 
            key={`status-${status}`}
            label={`Status: ${status.charAt(0).toUpperCase() + status.slice(1)}`}
            onDelete={() => onRemoveFilter('status', status)}
            deleteIcon={<X />}
            size="small"
            sx={{
              bgcolor: 'white',
              border: '1px solid #7c3aed',
              '& .MuiChip-deleteIcon': {
                color: '#7c3aed',
                '&:hover': {
                  color: '#6d28d9'
                }
              }
            }}
          />
        ))}
        
        {/* Age range filters */}
        {filters.ageRange.min !== undefined && (
          <Chip
            label={`Min age: ${formatAge(filters.ageRange.min)}`}
            onDelete={() => onRemoveFilter('ageMin')}
            deleteIcon={<X />}
            size="small"
            sx={{
              bgcolor: 'white',
              border: '1px solid #7c3aed',
              '& .MuiChip-deleteIcon': {
                color: '#7c3aed',
                '&:hover': {
                  color: '#6d28d9'
                }
              }
            }}
          />
        )}
        
        {filters.ageRange.max !== undefined && (
          <Chip
            label={`Max age: ${formatAge(filters.ageRange.max)}`}
            onDelete={() => onRemoveFilter('ageMax')}
            deleteIcon={<X />}
            size="small"
            sx={{
              bgcolor: 'white',
              border: '1px solid #7c3aed',
              '& .MuiChip-deleteIcon': {
                color: '#7c3aed',
                '&:hover': {
                  color: '#6d28d9'
                }
              }
            }}
          />
        )}
        
        {/* Weight range filters */}
        {filters.weightRange.min !== undefined && (
          <Chip
            label={`Min weight: ${formatWeight(filters.weightRange.min)}`}
            onDelete={() => onRemoveFilter('weightMin')}
            deleteIcon={<X />}
            size="small"
            sx={{
              bgcolor: 'white',
              border: '1px solid #7c3aed',
              '& .MuiChip-deleteIcon': {
                color: '#7c3aed',
                '&:hover': {
                  color: '#6d28d9'
                }
              }
            }}
          />
        )}
        
        {filters.weightRange.max !== undefined && (
          <Chip
            label={`Max weight: ${formatWeight(filters.weightRange.max)}`}
            onDelete={() => onRemoveFilter('weightMax')}
            deleteIcon={<X />}
            size="small"
            sx={{
              bgcolor: 'white',
              border: '1px solid #7c3aed',
              '& .MuiChip-deleteIcon': {
                color: '#7c3aed',
                '&:hover': {
                  color: '#6d28d9'
                }
              }
            }}
          />
        )}
        
        {/* Clear all button */}
        <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            onClick={onClearAll}
            size="small"
            sx={{
              color: '#7c3aed',
              fontWeight: 500,
              '&:hover': {
                color: '#6d28d9',
                bgcolor: 'transparent'
              }
            }}
          >
            Clear all
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
};

export default ActiveFilters;