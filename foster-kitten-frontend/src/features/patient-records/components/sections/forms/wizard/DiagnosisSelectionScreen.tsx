/**
 * File: DiagnosisSelectionScreen.tsx
 * Path: src/features/patient-records/components/sections/forms/wizard
 */

import React, { Suspense, lazy } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Skeleton
} from '@mui/material';
import {
  LocalHospital
} from '@mui/icons-material';

// Lazy load the heavy modal component
const DiagnosesSelectorModal = lazy(() => import('../DiagnosesSelectorModal'));

interface DiagnosisSelectionScreenProps {
  selectedDiagnosis: string;
  onDiagnosisSelect: (diagnosis: string) => void;
  onCancel?: () => void;
  disabled?: boolean;
}

const DiagnosisSelectionScreen: React.FC<DiagnosisSelectionScreenProps> = ({
  selectedDiagnosis,
  onDiagnosisSelect,
  onCancel,
  disabled = false
}) => {
  return (
    <Box sx={{ 
      p: { xs: 2, sm: 4 }, 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center',
      overflow: 'auto'
    }}>
      <Typography 
        variant="h5" 
        sx={{ 
          fontWeight: 600, 
          color: '#7c3aed', 
          mb: 2,
          textAlign: 'center'
        }}
      >
        Select a Diagnosis
      </Typography>
      
      <Typography 
        variant="body1" 
        sx={{ 
          color: '#6b7280', 
          mb: 4,
          textAlign: 'center'
        }}
      >
        Choose the primary diagnosis for this patient
      </Typography>
      
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
        <Suspense fallback={<Skeleton variant="rectangular" width={200} height={40} />}>
          <DiagnosesSelectorModal
            selectedDiagnosis={selectedDiagnosis}
            onDiagnosisChange={onDiagnosisSelect}
            disabled={disabled}
          />
        </Suspense>
      </Box>
      
      {selectedDiagnosis && (
        <Box 
          sx={{
            p: 3,
            backgroundColor: 'white',
            borderRadius: 3,
            border: '2px solid #7c3aed',
            textAlign: 'center'
          }}
        >
          <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
            Selected Diagnosis:
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#7c3aed' }}>
            {selectedDiagnosis}
          </Typography>
        </Box>
      )}
      
      {/* Cancel button for new entries */}
      {onCancel && (
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography 
            variant="body2" 
            sx={{ 
              color: '#6b7280',
              cursor: 'pointer',
              textDecoration: 'underline',
              '&:hover': { color: '#374151' }
            }}
            onClick={onCancel}
          >
            Cancel
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default DiagnosisSelectionScreen;