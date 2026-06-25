/**
 * File: SortSelector.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/SortSelector.tsx

import React from 'react';
import {
  Paper,
  ClickAwayListener,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  ToggleButtonGroup,
  ToggleButton,
  Box,
  alpha,
  useTheme
} from '@mui/material';
import {
  SortByAlpha as SortByAlphaIcon,
  Check as CheckIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon
} from '@mui/icons-material';
import type { SortConfig } from '@/features/patient-records/types/filters';

interface SortSelectorProps {
  sortConfig: SortConfig;
  onChange: (config: SortConfig) => void;
  onClose: () => void;
}

const SortSelector: React.FC<SortSelectorProps> = ({
  sortConfig,
  onChange,
  onClose
}) => {
  const theme = useTheme();
  
  // Define purple theme color
  const purpleMain = '#7c3aed';
  const purpleLight = alpha(purpleMain, 0.08);
  const purpleDark = '#6d28d9';

  // Sort options
  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'dateOfBirth', label: 'Age' },
    { value: 'intake.date', label: 'Intake Date' },
    { value: 'status', label: 'Status' },
    { value: 'weight', label: 'Weight' },
    { value: 'updatedAt', label: 'Last Updated' }
  ];

  // Handler for changing sort field
  const handleSortFieldChange = (field: string) => {
    onChange({
      field,
      direction: sortConfig.field === field 
        ? (sortConfig.direction === 'asc' ? 'desc' : 'asc') 
        : 'asc'
    });
  };

  // Handler for direction toggle
  const handleDirectionChange = (
    event: React.MouseEvent<HTMLElement>,
    newDirection: 'asc' | 'desc' | null
  ) => {
    if (newDirection !== null) {
      onChange({ ...sortConfig, direction: newDirection });
    }
  };

  // Get sort direction icon
  const getSortDirectionIcon = (direction: 'asc' | 'desc') => {
    return direction === 'asc' 
      ? <ArrowUpwardIcon fontSize="small" /> 
      : <ArrowDownwardIcon fontSize="small" />;
  };

  return (
    <ClickAwayListener onClickAway={onClose}>
      <Paper
        elevation={8}
        sx={{
          position: 'absolute',
          zIndex: 40,
          top: 'calc(100% + 8px)',
          right: 0,
          width: 280,
          p: 1,
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography
          variant="subtitle2"
          sx={{
            px: 2,
            py: 1,
            color: 'text.secondary',
            fontWeight: 500
          }}
        >
          Sort by
        </Typography>
        
        <List dense sx={{ py: 0 }}>
          {sortOptions.map((option) => (
            <ListItem key={option.value} disablePadding>
              <ListItemButton
                onClick={() => handleSortFieldChange(option.value)}
                selected={sortConfig.field === option.value}
                sx={{
                  borderRadius: 1,
                  mx: 0.5,
                  '&.Mui-selected': {
                    backgroundColor: purpleLight,
                    color: purpleMain,
                    '&:hover': {
                      backgroundColor: alpha(purpleMain, 0.12),
                    }
                  },
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.action.hover, 0.04),
                  }
                }}
              >
                {sortConfig.field === option.value && (
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <CheckIcon 
                      fontSize="small" 
                      sx={{ color: purpleMain }}
                    />
                  </ListItemIcon>
                )}
                <ListItemText 
                  primary={option.label}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: sortConfig.field === option.value ? 500 : 400
                  }}
                  sx={{
                    ml: sortConfig.field !== option.value ? 5 : 0
                  }}
                />
                {sortConfig.field === option.value && (
                  <Box sx={{ ml: 'auto', display: 'flex', color: purpleMain }}>
                    {getSortDirectionIcon(sortConfig.direction)}
                  </Box>
                )}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        
        <Divider sx={{ my: 1, mx: 1 }} />
        
        <Box sx={{ px: 2, pb: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontWeight: 500,
              display: 'block',
              mb: 1
            }}
          >
            Direction
          </Typography>
          <ToggleButtonGroup
            value={sortConfig.direction}
            exclusive
            onChange={handleDirectionChange}
            aria-label="sort direction"
            size="small"
            fullWidth
            sx={{
              '& .MuiToggleButton-root': {
                textTransform: 'none',
                fontSize: '0.875rem',
                py: 0.75,
                '&.Mui-selected': {
                  backgroundColor: purpleLight,
                  color: purpleMain,
                  '&:hover': {
                    backgroundColor: alpha(purpleMain, 0.12),
                  }
                },
                '&:hover': {
                  backgroundColor: alpha(theme.palette.action.hover, 0.04),
                }
              }
            }}
          >
            <ToggleButton value="asc" aria-label="ascending">
              <ArrowUpwardIcon fontSize="small" sx={{ mr: 0.5 }} />
              Ascending
            </ToggleButton>
            <ToggleButton value="desc" aria-label="descending">
              <ArrowDownwardIcon fontSize="small" sx={{ mr: 0.5 }} />
              Descending
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Paper>
    </ClickAwayListener>
  );
};

export default SortSelector;