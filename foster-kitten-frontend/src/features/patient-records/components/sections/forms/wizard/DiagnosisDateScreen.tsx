/**
 * File: DiagnosisDateScreen.tsx
 * Path: src/features/patient-records/components/sections/forms/wizard
 */

import React from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper
} from '@mui/material';
import {
  LocalHospital,
  ArrowForward
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';

interface DiagnosisDateScreenProps {
  diagnosisName: string;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onContinue: () => void;
  disabled?: boolean;
}

const DiagnosisDateScreen: React.FC<DiagnosisDateScreenProps> = ({
  diagnosisName,
  selectedDate,
  onDateChange,
  onContinue,
  disabled = false
}) => {
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, flex: 1, overflow: 'auto' }}>
        <Typography 
          variant="h5" 
          sx={{ 
            fontWeight: 600, 
            color: '#7c3aed', 
            mb: 2,
            textAlign: 'center'
          }}
        >
          When was this diagnosed?
        </Typography>
        
        <Typography 
          variant="body1" 
          sx={{ 
            color: '#6b7280', 
            mb: 4,
            textAlign: 'center'
          }}
        >
          Select the date when this condition was first diagnosed
        </Typography>
        
        <Paper 
          elevation={1} 
          sx={{ 
            p: 3, 
            mb: 4, 
            background: 'white',
            borderRadius: 3,
            border: '2px solid #7c3aed'
          }}
        >
          <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, textAlign: 'center' }}>
            Diagnosis Date
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              value={selectedDate ? new Date(selectedDate) : null}
              onChange={(newValue) => {
                if (newValue) {
                  const dateString = format(newValue, 'yyyy-MM-dd');
                  onDateChange(dateString);
                } else {
                  onDateChange('');
                }
              }}
              disabled={disabled}
              slotProps={{
                textField: {
                  variant: 'outlined',
                  fullWidth: true,
                  sx: {
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#7c3aed'
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#6d28d9'
                    }
                  }
                }
              }}
            />
          </LocalizationProvider>
        </Paper>
        
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            variant="contained"
            endIcon={<ArrowForward />}
            onClick={onContinue}
            disabled={disabled || !selectedDate}
            sx={{
              backgroundColor: '#7c3aed',
              color: 'white',
              py: 2,
              px: 4,
              borderRadius: 3,
              fontWeight: 600,
              fontSize: '1rem',
              '&:hover': { 
                backgroundColor: '#6d28d9',
                transform: 'translateY(-1px)'
              },
              '&:disabled': { opacity: 0.5 }
            }}
          >
            Continue to Causes
          </Button>
        </Box>
    </Box>
  );
};

export default DiagnosisDateScreen;