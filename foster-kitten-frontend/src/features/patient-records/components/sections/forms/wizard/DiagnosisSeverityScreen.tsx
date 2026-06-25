/**
 * File: DiagnosisSeverityScreen.tsx
 * Path: src/features/patient-records/components/sections/forms/wizard
 */

import React from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardHeader,
  IconButton
} from '@mui/material';
import {
  Close,
  LocalHospital
} from '@mui/icons-material';
import { DiagnosisSeverity } from '@/domain/diagnosis';

interface DiagnosisSeverityScreenProps {
  diagnosisName: string;
  selectedSeverity?: DiagnosisSeverity;
  onSeveritySelect: (severity: DiagnosisSeverity) => void;
  onBack: () => void;
  disabled?: boolean;
}

const DiagnosisSeverityScreen: React.FC<DiagnosisSeverityScreenProps> = ({
  diagnosisName,
  selectedSeverity,
  onSeveritySelect,
  onBack,
  disabled = false
}) => {
  const severityOptions = [
    {
      value: DiagnosisSeverity.MILD,
      label: 'Mild',
      description: 'Symptoms are minor and do not significantly impact the kitten\'s daily activities',
      backgroundColor: '#f0fdf4',
      selectedBackground: '#dcfce7',
      textColor: '#15803d',
      borderColor: '#bbf7d0',
      selectedBorderColor: '#22c55e'
    },
    {
      value: DiagnosisSeverity.MODERATE,
      label: 'Moderate',
      description: 'Symptoms cause noticeable discomfort and may affect normal behavior',
      backgroundColor: '#fffbeb',
      selectedBackground: '#fef3c7',
      textColor: '#d97706',
      borderColor: '#fde68a',
      selectedBorderColor: '#f59e0b'
    },
    {
      value: DiagnosisSeverity.SEVERE,
      label: 'Severe',
      description: 'Symptoms significantly impair the kitten\'s well-being and require immediate attention',
      backgroundColor: '#fef2f2',
      selectedBackground: '#fecaca',
      textColor: '#dc2626',
      borderColor: '#fca5a5',
      selectedBorderColor: '#ef4444'
    }
  ];
  
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, flex: 1, overflow: 'auto' }}>
        <Typography 
          variant="body1" 
          sx={{ 
            fontWeight: 500, 
            color: '#7c3aed', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          Select the severity level that best describes the current condition:
        </Typography>
        
        <Box display="flex" flexDirection="column" gap={2}>
          {severityOptions.map((option) => {
            const isSelected = selectedSeverity === option.value;
            
            return (
              <Button
                key={option.value}
                variant="outlined"
                fullWidth
                onClick={() => onSeveritySelect(option.value)}
                disabled={disabled}
                sx={{
                  p: 3,
                  textAlign: 'left',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  backgroundColor: isSelected ? option.selectedBackground : option.backgroundColor,
                  color: option.textColor,
                  borderColor: isSelected ? option.selectedBorderColor : option.borderColor,
                  borderWidth: isSelected ? 2 : 1,
                  boxShadow: isSelected ? `0 0 0 3px ${option.selectedBorderColor}33` : 'none',
                  '&:hover': {
                    borderColor: option.selectedBorderColor,
                    backgroundColor: option.selectedBackground,
                    transform: 'translateY(-1px)'
                  },
                  '&:disabled': { opacity: 0.5 },
                  textTransform: 'none',
                  justifyContent: 'flex-start',
                  borderRadius: 3
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  {option.label}
                </Typography>
                <Typography variant="body2" sx={{ textAlign: 'left', opacity: 0.9 }}>
                  {option.description}
                </Typography>
              </Button>
            );
          })}
        </Box>
    </Box>
  );
};

export default DiagnosisSeverityScreen;