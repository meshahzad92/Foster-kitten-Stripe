/**
 * File: UriAddAnotherSymptomScreen.tsx
 * Path: src/features/progress/components/uri
 */

import React from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  IconButton
} from '@mui/material';
import {
  Add,
  ArrowForward,
  Thermostat,
  Delete,
  Close
} from '@mui/icons-material';
import type { UriSymptomAssessmentUI } from '@/types/core/progress';
import type { UriSymptomType } from '@/domain/progress/uri/types';
import { 
  getSeverityLabel, 
  getSymptomLabel, 
  getSeverityColorClasses 
} from '@/features/progress/utils/uri/uriUtils';

interface UriAddAnotherSymptomScreenProps {
  symptoms: UriSymptomAssessmentUI[];
  onAddAnother: () => void;
  onContinueToNotes: () => void;
  onDelete?: () => void;
  onRemoveSymptom?: (symptomType: UriSymptomType) => void;
  isNew?: boolean;
  isDeleting?: boolean;
  disabled?: boolean;
}

const UriAddAnotherSymptomScreen: React.FC<UriAddAnotherSymptomScreenProps> = ({
  symptoms,
  onAddAnother,
  onContinueToNotes,
  onDelete,
  onRemoveSymptom,
  isNew = false,
  isDeleting = false,
  disabled = false
}) => {
  return (
    <Card 
      elevation={8}
      sx={{
        borderRadius: { xs: 0, sm: 4 },
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #f0f9ff 0%, #dbeafe 100%)',
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardHeader
        avatar={<Thermostat sx={{ color: 'white' }} />}
        title={
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            URI Symptoms
          </Typography>
        }
        sx={{
          background: 'linear-gradient(135deg, #1e40af, #2563eb)',
          color: 'white',
          '& .MuiCardHeader-title': { color: 'white' },
          '& .MuiSvgIcon-root': { color: 'white' }
        }}
      />
      
      <CardContent sx={{ p: { xs: 2, sm: 3 }, pb: { xs: 4, sm: 3 }, flex: 1, overflow: 'auto', minHeight: 0 }}>
        <Typography 
          variant="h6" 
          sx={{ 
            fontWeight: 600, 
            color: '#1e40af', 
            mb: 2,
            textAlign: 'center'
          }}
        >
          Symptoms Recorded
        </Typography>
        
        {/* List of recorded symptoms */}
        <Box sx={{ mb: 4 }}>
          {symptoms.map((symptom, index) => {
            const colorClasses = getSeverityColorClasses(symptom.score);
            
            return (
              <Box 
                key={symptom.symptomType}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 2,
                  mb: 2,
                  backgroundColor: 'white',
                  borderRadius: 2,
                  border: '1px solid #e5e7eb'
                }}
              >
                <Box sx={{ flex: 1, mr: 2 }}>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {getSymptomLabel(symptom.symptomType)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={getSeverityLabel(symptom.score)}
                    size="small"
                    sx={{
                      backgroundColor: colorClasses.bg === 'bg-green-100' ? '#dcfce7' :
                                      colorClasses.bg === 'bg-yellow-100' ? '#fef3c7' :
                                      colorClasses.bg === 'bg-orange-100' ? '#fed7aa' :
                                      colorClasses.bg === 'bg-red-100' ? '#fee2e2' : '#f3f4f6',
                      color: colorClasses.text === 'text-green-700' ? '#15803d' :
                             colorClasses.text === 'text-yellow-700' ? '#d97706' :
                             colorClasses.text === 'text-orange-700' ? '#ea580c' :
                             colorClasses.text === 'text-red-700' ? '#dc2626' : '#6b7280',
                      fontWeight: 600
                    }}
                  />
                  {onRemoveSymptom && (
                    <IconButton
                      size="small"
                      onClick={() => onRemoveSymptom(symptom.symptomType)}
                      disabled={disabled}
                      sx={{
                        color: '#dc2626',
                        '&:hover': {
                          backgroundColor: '#fee2e2',
                          color: '#b91c1c'
                        },
                        '&:disabled': {
                          opacity: 0.5
                        }
                      }}
                      aria-label={`Remove ${getSymptomLabel(symptom.symptomType)} symptom`}
                    >
                      <Close sx={{ fontSize: 18 }} />
                    </IconButton>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
        
        <Typography 
          variant="body1" 
          sx={{ 
            color: '#374151', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          Would you like to add another symptom?
        </Typography>
        
        <Box display="flex" flexDirection="column" gap={2} sx={{ pb: { xs: 3, sm: 0 } }}>
          <Button
            variant="contained"
            fullWidth
            startIcon={<Add />}
            onClick={onAddAnother}
            disabled={disabled}
            sx={{
              backgroundColor: '#2563eb',
              color: 'white',
              py: 2,
              borderRadius: 3,
              fontWeight: 600,
              fontSize: '1rem',
              '&:hover': { 
                backgroundColor: '#1d4ed8',
                transform: 'translateY(-1px)'
              },
              '&:disabled': { opacity: 0.5 }
            }}
          >
            Add Another Symptom
          </Button>
          
          <Button
            variant="outlined"
            fullWidth
            endIcon={<ArrowForward />}
            onClick={onContinueToNotes}
            disabled={disabled}
            sx={{
              color: '#1e40af',
              borderColor: '#2563eb',
              py: 2,
              borderRadius: 3,
              fontWeight: 600,
              fontSize: '1rem',
              '&:hover': { 
                backgroundColor: '#eff6ff',
                borderColor: '#1e40af',
                transform: 'translateY(-1px)'
              },
              '&:disabled': { opacity: 0.5 }
            }}
          >
            Continue to Notes
          </Button>
          
          {onDelete && (
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Delete />}
              onClick={onDelete}
              disabled={disabled || isDeleting}
              sx={{
                color: isNew ? '#6b7280' : '#dc2626',
                borderColor: isNew ? '#d1d5db' : '#dc2626',
                py: 2,
                borderRadius: 3,
                fontWeight: 600,
                fontSize: '1rem',
                '&:hover': {
                  backgroundColor: isNew ? '#f9fafb' : '#fee2e2',
                  borderColor: isNew ? '#9ca3af' : '#b91c1c',
                  transform: 'translateY(-1px)'
                },
                '&:disabled': { opacity: 0.5 }
              }}
            >
              {isDeleting ? 'Deleting...' : (isNew ? 'Cancel' : 'Delete Entry')}
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default UriAddAnotherSymptomScreen;