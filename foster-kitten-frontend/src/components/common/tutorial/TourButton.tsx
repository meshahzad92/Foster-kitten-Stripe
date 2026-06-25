/**
 * File: TourButton.tsx
 * Path: src/components/common/tutorial
 */

import React from 'react';
import { Button } from '@mui/material';
import { PlayArrow } from '@mui/icons-material';
import { useTour } from '@/features/tour/TourContext';

interface TourButtonProps {
  children: React.ReactNode;
}

const TourButton: React.FC<TourButtonProps> = ({ children }) => {
  const { startTour } = useTour();
  
  return (
    <div className="mt-4 mb-4">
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
        {children}
      </Button>
    </div>
  );
};

export default TourButton;