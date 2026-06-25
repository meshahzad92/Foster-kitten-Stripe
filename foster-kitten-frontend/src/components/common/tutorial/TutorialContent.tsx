/**
 * File: TutorialContent.tsx
 * Path: src/components/common/tutorial
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  IconButton,
  Slide
} from '@mui/material';
import { Close } from '@mui/icons-material';
import TutorialMessage from './TutorialMessage';

export interface TutorialStep {
  title: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
}

interface TutorialContentProps {
  tutorial: TutorialStep;
  onClose: () => void;
}

const TutorialContent: React.FC<TutorialContentProps> = ({ tutorial, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Trigger entrance animation after a short delay
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    
    // Wait for the exit animation to complete before calling onClose
    setTimeout(() => {
      onClose();
    }, 300); // Match this duration with the CSS transition duration
  };

  return (
    <Box
      sx={{
        position: 'relative',
        mb: 3,
        px: { xs: 2, md: 3 }
      }}
    >
      <Slide
        direction="up"
        in={isVisible && !isExiting}
        timeout={300}
      >
        <Box sx={{ position: 'relative' }}>
          <TutorialMessage
            title={tutorial.title}
            icon={tutorial.icon}
            sx={{ pr: { xs: 8, md: 9 } }} // Increased right padding for close button
          >
            {tutorial.content}
          </TutorialMessage>
        
          {/* Close button positioned absolutely within the message */}
          <IconButton
            onClick={handleClose}
            aria-label="Close tutorial"
            sx={{
              position: 'absolute',
              top: { xs: 16, md: 24 },
              right: { xs: 16, md: 24 },
              backgroundColor: '#757575', // neutral-500 equivalent
              color: 'white',
              width: 32,
              height: 32,
              border: '1px solid #bdbdbd', // neutral-300 equivalent
              '&:hover': {
                backgroundColor: '#616161', // neutral-600 equivalent
                boxShadow: 3
              },
              transition: 'all 0.2s ease-in-out'
            }}
          >
            <Close sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Slide>
    </Box>
  );
};

export default TutorialContent;