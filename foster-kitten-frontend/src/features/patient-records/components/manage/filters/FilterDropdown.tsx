/**
 * File: FilterDropdown.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/FilterDropdown.tsx

import React from 'react';
import {
  Paper,
  Typography,
  IconButton,
  Checkbox,
  FormControlLabel,
  TextField,
  Button,
  Box,
  Divider,
  ClickAwayListener
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import type { PatientFilter } from '@/features/patient-records/types/filters';


interface FilterDropdownProps {
  filters: PatientFilter;
  onChange: (filters: PatientFilter) => void;
  onClose: () => void;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  filters,
  onChange,
  onClose
}) => {

  // Status filter handlers
  const handleStatusChange = (status: string) => {
    const newStatuses = [...filters.status];
    
    if (newStatuses.includes(status)) {
      // Remove the status if it's already selected
      onChange({
        ...filters,
        status: newStatuses.filter(s => s !== status)
      });
    } else {
      // Add the status if it's not already selected
      onChange({
        ...filters,
        status: [...newStatuses, status]
      });
    }
  };

  // Age range filter handlers
  const handleAgeMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseInt(e.target.value) : undefined;
    onChange({
      ...filters,
      ageRange: {
        ...filters.ageRange,
        min: value
      }
    });
  };

  const handleAgeMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseInt(e.target.value) : undefined;
    onChange({
      ...filters,
      ageRange: {
        ...filters.ageRange,
        max: value
      }
    });
  };

  // Weight range filter handlers
  const handleWeightMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    onChange({
      ...filters,
      weightRange: {
        ...filters.weightRange,
        min: value
      }
    });
  };

  const handleWeightMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    onChange({
      ...filters,
      weightRange: {
        ...filters.weightRange,
        max: value
      }
    });
  };

  // Reset all filters
  const handleResetFilters = () => {
    onChange({
      status: [],
      ageRange: {},
      weightRange: {}
    });
  };

  return (
    <ClickAwayListener onClickAway={onClose}>
        <Paper
          elevation={8}
          sx={{
            position: 'absolute',
            zIndex: 40,
            top: '100%',
            mt: 1,
            right: 0,
            width: 320,
            p: 3,
            borderRadius: 2,
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" component="h3" fontWeight={500}>
              Filters
            </Typography>
            <IconButton
              onClick={onClose}
              size="small"
              aria-label="Close"
              sx={{ color: 'text.secondary' }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Status filter section */}
          <Box mb={3}>
            <Typography
              variant="subtitle2"
              component="h4"
              color="text.secondary"
              gutterBottom
              fontWeight={500}
            >
              Status
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {['active', 'completed', 'archived'].map((status) => (
                <FormControlLabel
                  key={status}
                  control={
                    <Checkbox
                      checked={filters.status.includes(status)}
                      onChange={() => handleStatusChange(status)}
                      size="small"
                    />
                  }
                  label={
                    <Typography variant="body2" textTransform="capitalize">
                      {status}
                    </Typography>
                  }
                />
              ))}
            </Box>
          </Box>

          {/* Age range filter section */}
          <Box mb={3}>
            <Typography
              variant="subtitle2"
              component="h4"
              color="text.secondary"
              gutterBottom
              fontWeight={500}
            >
              Age (in days)
            </Typography>
            <Box display="grid" gridTemplateColumns="1fr 1fr" gap={1}>
              <TextField
                label="Min"
                type="number"
                value={filters.ageRange.min ?? ''}
                onChange={handleAgeMinChange}
                inputProps={{ min: 0 }}
                size="small"
                variant="outlined"
                fullWidth
              />
              <TextField
                label="Max"
                type="number"
                value={filters.ageRange.max ?? ''}
                onChange={handleAgeMaxChange}
                inputProps={{ min: 0 }}
                size="small"
                variant="outlined"
                fullWidth
              />
            </Box>
          </Box>

          {/* Weight range filter section */}
          <Box mb={3}>
            <Typography
              variant="subtitle2"
              component="h4"
              color="text.secondary"
              gutterBottom
              fontWeight={500}
            >
              Weight (in oz)
            </Typography>
            <Box display="grid" gridTemplateColumns="1fr 1fr" gap={1}>
              <TextField
                label="Min"
                type="number"
                value={filters.weightRange.min ?? ''}
                onChange={handleWeightMinChange}
                inputProps={{ min: 0, step: 0.1 }}
                size="small"
                variant="outlined"
                fullWidth
              />
              <TextField
                label="Max"
                type="number"
                value={filters.weightRange.max ?? ''}
                onChange={handleWeightMaxChange}
                inputProps={{ min: 0, step: 0.1 }}
                size="small"
                variant="outlined"
                fullWidth
              />
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Actions */}
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Button
              onClick={handleResetFilters}
              size="small"
              sx={{
                color: 'text.secondary',
                '&:hover': { backgroundColor: 'action.hover' },
              }}
            >
              Reset all
            </Button>
            <Button
              onClick={onClose}
              variant="contained"
              size="small"
              disableElevation
              sx={{
                backgroundColor: 'primary.main',
                '&:hover': { backgroundColor: 'primary.dark' },
                borderRadius: 1.5,
                px: 2,
              }}
            >
              Apply
            </Button>
          </Box>
        </Paper>
    </ClickAwayListener>
  );
};

export default FilterDropdown;