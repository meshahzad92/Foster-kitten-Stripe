/**
 * File: DiagnosisNotesScreen.tsx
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
  Description,
  ArrowForward
} from '@mui/icons-material';

interface DiagnosisNotesScreenProps {
  diagnosisName: string;
  notes: string;
  onNotesChange: (notes: string) => void;
  onContinue: () => void;
  disabled?: boolean;
}

const DiagnosisNotesScreen: React.FC<DiagnosisNotesScreenProps> = ({
  diagnosisName,
  notes,
  onNotesChange,
  onContinue,
  disabled = false
}) => {
  const [localNotes, setLocalNotes] = useState(notes);
  
  const handleNotesChange = (value: string) => {
    setLocalNotes(value);
    onNotesChange(value);
  };
  
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        <Typography 
          variant="body1" 
          sx={{ 
            color: '#7c3aed', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          Add any additional clinical notes (Optional)
        </Typography>
        
        <Typography 
          variant="body2" 
          sx={{ 
            color: '#6b7280', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          Include any additional observations, treatment plans, or important details
        </Typography>
        
        <Box sx={{ flex: 1, mb: 3 }}>
          <TextField
            value={localNotes}
            onChange={(e) => handleNotesChange(e.target.value)}
            placeholder="Add any additional notes about the diagnosis..."
            multiline
            rows={6}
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
            Continue to Vet Info
          </Button>
        </Box>
    </Box>
  );
};

export default DiagnosisNotesScreen;