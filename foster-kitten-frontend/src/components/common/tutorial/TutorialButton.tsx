/**
 * File: TutorialButton.tsx
 * Path: src/components/common/tutorial
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  IconButton,
  Popper,
  Paper,
  ClickAwayListener,
  Fade
} from '@mui/material';
import { HelpOutline } from '@mui/icons-material';
import TutorialMenu from '@/components/common/tutorial/TutorialMenu';
import { useTour } from '@/features/tour/TourContext';

interface TutorialButtonProps {
  topics: {
    id: string;
    title: string;
  }[];
  onSelectTopic: (topicId: string) => void;
  className?: string;
}

const TutorialButton: React.FC<TutorialButtonProps> = ({ 
  topics, 
  onSelectTopic,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { startTour } = useTour();

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
    setAnchorEl(null);
  };

  const handleTopicSelect = (topicId: string) => {
    // Special handling for "take-tour" - start the tour instead of showing tutorial content
    if (topicId === 'take-tour') {
      startTour();
      handleClose();
      return;
    }
    
    // Normal tutorial selection
    onSelectTopic(topicId);
    handleClose();
  };

  return (
    <>
      <IconButton
        onClick={handleClick}
        aria-label="Help and tutorials"
        title="Help and tutorials"
        sx={{
          color: '#9c27b0', // purple-600 equivalent
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            backgroundColor: '#f3e5f5', // purple-100 equivalent
            transform: 'scale(1.1)',
            boxShadow: 1
          },
          '& .MuiSvgIcon-root': {
            transition: 'transform 0.3s ease-in-out',
            transform: isOpen ? 'rotate(12deg)' : 'rotate(0deg)'
          }
        }}
      >
        <HelpOutline />
      </IconButton>

      <Popper
        open={isOpen}
        anchorEl={anchorEl}
        placement="bottom-start"
        transition
        sx={{ zIndex: 1300 }}
      >
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={300}>
            <Paper
              elevation={8}
              sx={{
                width: 256,
                mt: 1,
                borderRadius: 2,
                overflow: 'hidden',
                border: '1px solid #e0e0e0'
              }}
            >
              <ClickAwayListener onClickAway={handleClose}>
                <div>
                  <TutorialMenu 
                    topics={topics} 
                    onSelectTopic={handleTopicSelect} 
                  />
                </div>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  );
};

export default TutorialButton;