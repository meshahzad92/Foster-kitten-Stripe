/**
 * File: TourStartButton.tsx
 * Path: src/features/tour/components
 */

import React from 'react';
import { Button, Box, Typography } from '@mui/material';
import { PlayArrow, Help } from '@mui/icons-material';
import { useTour } from '../TourContext';

interface TourStartButtonProps {
  variant?: 'large' | 'small';
  className?: string;
}

const TourStartButton: React.FC<TourStartButtonProps> = ({ 
  variant = 'large',
  className = ''
}) => {
  const { tourState, startTour } = useTour();

  // Don't show if tour is already active
  if (tourState.isActive) {
    return null;
  }

  if (variant === 'small') {
    return (
      <Button
        onClick={startTour}
        startIcon={<Help />}
        variant="outlined"
        size="small"
        className={className}
        sx={{
          borderColor: 'primary.main',
          color: 'primary.main',
          '&:hover': {
            backgroundColor: 'primary.50',
            borderColor: 'primary.dark'
          }
        }}
      >
        Take Tour
      </Button>
    );
  }

  return (
    <Box
      className={className}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        p: 3,
        backgroundColor: 'rgba(124, 58, 237, 0.05)',
        borderRadius: 3,
        border: '2px dashed rgba(124, 58, 237, 0.3)',
        maxWidth: '400px',
        margin: '0 auto'
      }}
    >
      <Typography
        variant="h6"
        sx={{
          color: 'primary.main',
          fontWeight: 600,
          textAlign: 'center'
        }}
      >
        {tourState.hasCompletedTour 
          ? '🎯 Take the Tour Again'
          : '🌟 New to Foster Kitten?'
        }
      </Typography>
      
      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          textAlign: 'center',
          mb: 1
        }}
      >
        {tourState.hasCompletedTour
          ? 'Refresh your memory with our interactive tour'
          : 'Take a quick tour to learn how to track your kittens\' health!'
        }
      </Typography>

      <Button
        onClick={startTour}
        startIcon={<PlayArrow />}
        variant="contained"
        size="large"
        sx={{
          backgroundColor: 'primary.main',
          px: 3,
          py: 1.5,
          borderRadius: 2,
          '&:hover': {
            backgroundColor: 'primary.dark'
          }
        }}
      >
        {tourState.hasCompletedTour ? 'Retake Tour' : 'Start Tour'}
      </Button>
    </Box>
  );
};

export default TourStartButton;