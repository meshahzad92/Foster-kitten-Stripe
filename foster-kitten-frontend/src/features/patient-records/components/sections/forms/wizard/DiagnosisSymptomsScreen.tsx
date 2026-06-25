/**
 * File: DiagnosisSymptomsScreen.tsx
 * Path: src/features/patient-records/components/sections/forms/wizard
 */

import React from 'react';
import {
  Box,
  Typography,
  Button,
  Chip
} from '@mui/material';
import {
  ArrowForward,
  Close
} from '@mui/icons-material';
import SymptomSelectorModal from '../SymptomSelectorModal';
import { getSymptomLabel } from '@/domain/diagnosis/constants/symptomConstants';

interface DiagnosisSymptomsScreenProps {
  diagnosisName: string;
  selectedSymptoms: string[];
  onSymptomsChange: (symptoms: string[]) => void;
  onContinue: () => void;
  disabled?: boolean;
}

const DiagnosisSymptomsScreen: React.FC<DiagnosisSymptomsScreenProps> = ({
  diagnosisName,
  selectedSymptoms,
  onSymptomsChange,
  onContinue,
  disabled = false
}) => {
  const handleRemoveSymptom = (symptomToRemove: string) => {
    onSymptomsChange(selectedSymptoms.filter(symptom => symptom !== symptomToRemove));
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
          What symptoms are present? (Optional)
        </Typography>
        
        <Typography 
          variant="body2" 
          sx={{ 
            color: '#6b7280', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          Select the symptoms observed at the time of diagnosis
        </Typography>
        
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
          <SymptomSelectorModal
            selectedSymptoms={selectedSymptoms}
            onSymptomsChange={onSymptomsChange}
            disabled={disabled}
          />
        </Box>
        
        {/* Selected symptoms display */}
        {selectedSymptoms.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontWeight: 500 }}>
              Selected symptoms:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {selectedSymptoms.map((symptom, index) => (
                <Chip
                  key={index}
                  label={getSymptomLabel(symptom)}
                  onDelete={() => handleRemoveSymptom(symptom)}
                  deleteIcon={<Close sx={{ fontSize: 12 }} />}
                  disabled={disabled}
                  sx={{
                    backgroundColor: 'white',
                    color: '#7c3aed',
                    border: '2px solid #7c3aed',
                    fontWeight: 600,
                    '& .MuiChip-deleteIcon': {
                      color: '#7c3aed',
                      '&:hover': {
                        color: '#dc2626',
                        backgroundColor: '#fee2e2'
                      }
                    },
                    '&:hover': {
                      backgroundColor: '#f8fafc',
                      borderColor: '#6d28d9'
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
        
        {selectedSymptoms.length === 0 && (
          <Box sx={{ 
            p: 3, 
            backgroundColor: '#f9fafb', 
            borderRadius: 2, 
            border: '1px dashed #d1d5db',
            textAlign: 'center',
            mb: 4
          }}>
            <Typography variant="body2" sx={{ color: '#6b7280', fontStyle: 'italic' }}>
              No symptoms selected. Click "Select Symptoms" to add observed symptoms.
            </Typography>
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
            Continue to Notes
          </Button>
        </Box>
    </Box>
  );
};

export default DiagnosisSymptomsScreen;