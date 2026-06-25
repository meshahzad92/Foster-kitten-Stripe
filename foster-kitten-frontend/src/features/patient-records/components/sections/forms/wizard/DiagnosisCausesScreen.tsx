/**
 * File: DiagnosisCausesScreen.tsx
 * Path: src/features/patient-records/components/sections/forms/wizard
 */

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Chip
} from '@mui/material';
import {
  ArrowForward,
  Add
} from '@mui/icons-material';
import { DIAGNOSES } from '@/domain/diagnosis';

interface DiagnosisCausesScreenProps {
  diagnosisName: string;
  selectedCauses: string[];
  onCausesChange: (causes: string[]) => void;
  onContinue: () => void;
  disabled?: boolean;
}

const DiagnosisCausesScreen: React.FC<DiagnosisCausesScreenProps> = ({
  diagnosisName,
  selectedCauses,
  onCausesChange,
  onContinue,
  disabled = false
}) => {
  const [customCause, setCustomCause] = useState('');
  
  // Get the diagnosis object to access common causes
  const diagnosisObj = Object.values(DIAGNOSES).find(d => d.name === diagnosisName);
  const commonCauses = diagnosisObj?.commonCauses || [];
  
  const handleToggleCommonCause = (cause: string) => {
    if (selectedCauses.includes(cause)) {
      onCausesChange(selectedCauses.filter(c => c !== cause));
    } else {
      onCausesChange([...selectedCauses, cause]);
    }
  };
  
  const handleAddCustomCause = () => {
    if (customCause.trim() && !selectedCauses.includes(customCause.trim())) {
      onCausesChange([...selectedCauses, customCause.trim()]);
      setCustomCause('');
    }
  };
  
  const handleRemoveCause = (causeToRemove: string) => {
    onCausesChange(selectedCauses.filter(c => c !== causeToRemove));
  };
  
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, flex: 1, overflow: 'auto' }}>
        <Typography 
          variant="body1" 
          sx={{ 
            color: '#7c3aed', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          What may have caused this condition? (Optional)
        </Typography>
        
        {/* Common causes section */}
        {commonCauses.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontWeight: 500 }}>
              Common causes for this diagnosis:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {commonCauses.map((cause, index) => {
                const isSelected = selectedCauses.includes(cause);
                return (
                  <Button
                    key={index}
                    variant={isSelected ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => handleToggleCommonCause(cause)}
                    disabled={disabled}
                    sx={{
                      backgroundColor: isSelected ? '#7c3aed' : 'white',
                      color: isSelected ? 'white' : '#7c3aed',
                      borderColor: '#7c3aed',
                      borderRadius: 2,
                      textTransform: 'none',
                      '&:hover': {
                        backgroundColor: isSelected ? '#6d28d9' : '#f3e8ff'
                      }
                    }}
                  >
                    {cause}
                  </Button>
                );
              })}
            </Box>
          </Box>
        )}
        
        {/* Custom cause input */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontWeight: 500 }}>
            Add other possible causes:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              placeholder="Enter a possible cause"
              value={customCause}
              onChange={(e) => setCustomCause(e.target.value)}
              fullWidth
              disabled={disabled}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomCause();
                }
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'white',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#7c3aed'
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#6d28d9'
                  }
                }
              }}
            />
            <Button
              variant="contained"
              onClick={handleAddCustomCause}
              disabled={disabled || !customCause.trim()}
              sx={{
                backgroundColor: '#7c3aed',
                minWidth: 'auto',
                px: 2,
                '&:hover': {
                  backgroundColor: '#6d28d9'
                }
              }}
            >
              <Add />
            </Button>
          </Box>
        </Box>
        
        {/* Selected causes display */}
        {selectedCauses.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontWeight: 500 }}>
              Selected causes:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {selectedCauses.map((cause, index) => (
                <Chip
                  key={index}
                  label={cause}
                  onDelete={() => handleRemoveCause(cause)}
                  disabled={disabled}
                  sx={{
                    backgroundColor: '#f3e8ff',
                    color: '#7c3aed',
                    '& .MuiChip-deleteIcon': {
                      color: '#7c3aed',
                      '&:hover': {
                        color: '#6d28d9'
                      }
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
        
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            variant="contained"
            endIcon={<ArrowForward />}
            onClick={onContinue}
            disabled={disabled}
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
            Continue to Symptoms
          </Button>
        </Box>
    </Box>
  );
};

export default DiagnosisCausesScreen;