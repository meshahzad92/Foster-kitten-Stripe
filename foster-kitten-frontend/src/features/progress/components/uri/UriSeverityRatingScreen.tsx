/**
 * File: UriSeverityRatingScreen.tsx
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
  IconButton
} from '@mui/material';
import {
  Close,
  Thermostat
} from '@mui/icons-material';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import { 
  getSeverityLabel, 
  getSymptomLabel, 
  getSymptomSeverityDescription
} from '@/features/progress/utils/uri/uriUtils';

interface UriSeverityRatingScreenProps {
  symptomType: UriSymptomType;
  selectedScore?: UriSeverityScore;
  onScoreSelect: (score: UriSeverityScore) => void;
  onBack: () => void;
  disabled?: boolean;
}

const UriSeverityRatingScreen: React.FC<UriSeverityRatingScreenProps> = ({
  symptomType,
  selectedScore,
  onScoreSelect,
  onBack,
  disabled = false
}) => {
  const symptomDetails = URI_SYMPTOMS[symptomType];
  
  return (
    <Card 
      elevation={8}
      sx={{
        borderRadius: 4,
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #f0f9ff 0%, #dbeafe 100%)',
        maxHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardHeader
        avatar={<Thermostat sx={{ color: 'white' }} />}
        title={
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {getSymptomLabel(symptomType)}
          </Typography>
        }
        action={
          <IconButton onClick={onBack} sx={{ color: 'white' }}>
            <Close />
          </IconButton>
        }
        sx={{
          background: 'linear-gradient(135deg, #1e40af, #2563eb)',
          color: 'white',
          '& .MuiCardHeader-title': { color: 'white' },
          '& .MuiSvgIcon-root': { color: 'white' }
        }}
      />
      
      <CardContent sx={{ p: 3, flex: 1, overflow: 'auto' }}>
        <Typography 
          variant="body1" 
          sx={{ 
            fontWeight: 500, 
            color: '#1e40af', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          Select the description that best matches what you observe:
        </Typography>
        
        <Box display="flex" flexDirection="column" gap={2}>
          {[1, 2, 3, 4].map((score) => {
            // Skip if no description for this severity
            if (!symptomDetails.severityDescriptions[score as UriSeverityScore]) {
              return null;
            }

            const isSelected = selectedScore === score;
            
            // Define severity colors
            let backgroundColor = '';
            let textColor = '';
            let borderColor = '';
            
            switch(score) {
              case 1: // Mild
                backgroundColor = isSelected ? '#dcfce7' : '#f0fdf4';
                textColor = '#15803d';
                borderColor = isSelected ? '#22c55e' : '#bbf7d0';
                break;
              case 2: // Moderate
                backgroundColor = isSelected ? '#fef3c7' : '#fffbeb';
                textColor = '#d97706';
                borderColor = isSelected ? '#f59e0b' : '#fde68a';
                break;
              case 3: // Severe
                backgroundColor = isSelected ? '#fed7aa' : '#fff7ed';
                textColor = '#ea580c';
                borderColor = isSelected ? '#f97316' : '#fdba74';
                break;
              case 4: // Emergency
                backgroundColor = isSelected ? '#fee2e2' : '#fef2f2';
                textColor = '#dc2626';
                borderColor = isSelected ? '#ef4444' : '#fca5a5';
                break;
            }
            
            return (
              <Button
                key={score}
                variant="outlined"
                fullWidth
                onClick={() => onScoreSelect(score as UriSeverityScore)}
                disabled={disabled}
                sx={{
                  p: 3,
                  textAlign: 'left',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  backgroundColor,
                  color: textColor,
                  borderColor,
                  borderWidth: isSelected ? 2 : 1,
                  boxShadow: isSelected ? `0 0 0 3px ${borderColor}33` : 'none',
                  '&:hover': {
                    borderColor: borderColor,
                    backgroundColor,
                    transform: 'translateY(-1px)'
                  },
                  '&:disabled': { opacity: 0.5 },
                  textTransform: 'none',
                  justifyContent: 'flex-start',
                  borderRadius: 3
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  {getSeverityLabel(score as UriSeverityScore)}
                </Typography>
                <Typography variant="body2" sx={{ textAlign: 'left', opacity: 0.9 }}>
                  {getSymptomSeverityDescription(
                    symptomType, 
                    score as UriSeverityScore
                  )}
                </Typography>
              </Button>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
};

export default UriSeverityRatingScreen;