/**
 * File: DiagnosisVetScreen.tsx
 * Path: src/features/patient-records/components/sections/forms/wizard
 */

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField
} from '@mui/material';
import {
  Person,
  Check
} from '@mui/icons-material';

interface DiagnosisVetScreenProps {
  diagnosisName: string;
  veterinarianName: string;
  onVeterinarianChange: (name: string) => void;
  onSave: () => void;
  onSkip: () => void;
  disabled?: boolean;
}

const DiagnosisVetScreen: React.FC<DiagnosisVetScreenProps> = ({
  diagnosisName,
  veterinarianName,
  onVeterinarianChange,
  onSave,
  onSkip,
  disabled = false
}) => {
  const [localVetName, setLocalVetName] = useState(veterinarianName);
  
  const handleVetNameChange = (value: string) => {
    setLocalVetName(value);
    onVeterinarianChange(value);
  };
  
  const handleSave = () => {
    onSave();
  };
  
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typography 
          variant="h5" 
          sx={{ 
            fontWeight: 600, 
            color: '#7c3aed', 
            mb: 2,
            textAlign: 'center'
          }}
        >
          Attending Veterinarian
        </Typography>
        
        <Typography 
          variant="body1" 
          sx={{ 
            color: '#6b7280', 
            mb: 4,
            textAlign: 'center'
          }}
        >
          Enter the name of the veterinarian who made this diagnosis (Optional)
        </Typography>
        
        <Box sx={{ mb: 4 }}>
          <TextField
            value={localVetName}
            onChange={(e) => handleVetNameChange(e.target.value)}
            placeholder="Enter veterinarian name"
            fullWidth
            variant="outlined"
            disabled={disabled}
            sx={{
              backgroundColor: 'white',
              borderRadius: 2,
              '& .MuiOutlinedInput-root': {
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#7c3aed'
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#6d28d9'
                }
              }
            }}
          />
        </Box>
        
        <Box display="flex" flexDirection="column" gap={2}>
          <Button
            variant="contained"
            startIcon={<Check />}
            onClick={handleSave}
            disabled={disabled}
            sx={{
              backgroundColor: '#7c3aed',
              color: 'white',
              py: 2,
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
            Save Diagnosis
          </Button>
          
          {!localVetName.trim() && (
            <Button
              variant="outlined"
              onClick={onSkip}
              disabled={disabled}
              sx={{
                color: '#6b7280',
                borderColor: '#d1d5db',
                py: 1.5,
                borderRadius: 3,
                fontWeight: 500,
                '&:hover': { 
                  backgroundColor: '#f9fafb',
                  borderColor: '#9ca3af'
                },
                '&:disabled': { opacity: 0.5 }
              }}
            >
              Skip and Save
            </Button>
          )}
        </Box>
    </Box>
  );
};

export default DiagnosisVetScreen;