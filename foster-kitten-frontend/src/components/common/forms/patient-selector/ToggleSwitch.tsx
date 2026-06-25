/**
 * File: ToggleSwitch.tsx
 * Path: src/components/common/forms/patient-selector
 */

// src/components/common/forms/patient-selector/ToggleSwitch.tsx
import React from 'react';
import {
  ToggleButtonGroup,
  ToggleButton,
  Button,
  Box
} from '@mui/material';

interface ToggleSwitchProps {
  showCurrentPatients: boolean;
  onToggle: () => void;
  onAddNewClick?: () => void;
  disabled?: boolean;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  showCurrentPatients,
  onToggle,
  onAddNewClick,
  disabled
}) => (
  <Box sx={{ 
    display: 'flex', 
    flexDirection: { xs: 'column', sm: 'row' },
    alignItems: { xs: 'stretch', sm: 'center' }, 
    justifyContent: { xs: 'center', sm: 'space-between' },
    gap: { xs: 2, sm: 2 }
  }}>
    <ToggleButtonGroup
      value={showCurrentPatients ? 'current' : 'past'}
      exclusive
      onChange={(event, newValue) => {
        if (newValue && ((newValue === 'current') !== showCurrentPatients)) {
          onToggle();
        }
      }}
      disabled={disabled}
      sx={{
        display: 'flex',
        justifyContent: { xs: 'center', sm: 'flex-start' },
        '& .MuiToggleButtonGroup-root': {
          borderRadius: '9999px'
        },
        '& .MuiToggleButton-root': {
          px: { xs: 4, sm: 3 },
          py: 1,
          fontSize: '0.875rem',
          fontWeight: 500,
          textTransform: 'none',
          border: '1px solid #e5e7eb',
          color: '#374151',
          bgcolor: '#f9fafb',
          minWidth: { xs: 80, sm: 'auto' },
          flex: { xs: 1, sm: 'none' },
          '&:first-of-type': {
            borderTopLeftRadius: '9999px',
            borderBottomLeftRadius: '9999px',
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0
          },
          '&:last-of-type': {
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: 0,
            borderTopRightRadius: '9999px',
            borderBottomRightRadius: '9999px'
          },
          '&:hover': {
            bgcolor: '#f3f4f6'
          },
          '&.Mui-selected': {
            bgcolor: '#7c3aed',
            color: 'white',
            borderColor: '#7c3aed',
            '&:hover': {
              bgcolor: '#6d28d9'
            }
          }
        }
      }}
    >
      <ToggleButton value="current">
        Current
      </ToggleButton>
      <ToggleButton value="past">
        Past
      </ToggleButton>
    </ToggleButtonGroup>
    
    {onAddNewClick && (
      <Button
        onClick={onAddNewClick}
        disabled={disabled}
        variant="contained"
        size="medium"
        sx={{
          px: { xs: 4, sm: 3 },
          py: 1,
          fontSize: '0.875rem',
          fontWeight: 600,
          borderRadius: '9999px',
          textTransform: 'none',
          bgcolor: '#059669',
          color: 'white',
          minHeight: 40,
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          '&:hover': {
            bgcolor: '#047857',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
          },
          '&:disabled': {
            bgcolor: '#d1d5db',
            color: '#9ca3af'
          }
        }}
      >
        + New
      </Button>
    )}
  </Box>
);

export default ToggleSwitch;