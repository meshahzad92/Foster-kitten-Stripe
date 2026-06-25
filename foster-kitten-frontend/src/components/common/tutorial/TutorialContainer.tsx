/**
 * File: TutorialContainer.tsx
 * Path: src/components/common/tutorial
 */

import React, { useState } from 'react';
import {
  Box,
  Slide,
  Fade
} from '@mui/material';
import TutorialButton from '@/components/common/tutorial/TutorialButton';
import TutorialContent from '@/components/common/tutorial/TutorialContent';
import { Tutorial, TutorialTopic } from '@/tutorials/types';

interface TutorialContainerProps {
  feature: string;
  topics: TutorialTopic[];
  activeTutorial: Tutorial | null;
  onSelectTopic: (topicId: string) => void;
  onCloseTutorial: () => void;
  sx?: object;
}

const TutorialContainer: React.FC<TutorialContainerProps> = ({
  topics,
  activeTutorial,
  onSelectTopic,
  onCloseTutorial,
  sx = {}
}) => {
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  const handleCloseTutorial = () => {
    // Set animating out state to trigger exit animation
    setIsAnimatingOut(true);
    
    // Wait for animation to complete before calling the onClose handler
    setTimeout(() => {
      onCloseTutorial();
      setIsAnimatingOut(false);
    }, 300); // Match the animation duration
  };

  return (
    <Box sx={{ ...sx }}>
      {/* Tutorial Button */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          mb: 1
        }}
      >
        <Fade in timeout={500}>
          <Box>
            <TutorialButton 
              topics={topics} 
              onSelectTopic={onSelectTopic}
            />
          </Box>
        </Fade>
      </Box>
      
      {/* Tutorial Content */}
      <Slide
        direction="down"
        in={!!activeTutorial && !isAnimatingOut}
        timeout={300}
      >
        <Box>
          {activeTutorial && (
            <TutorialContent 
              tutorial={activeTutorial}
              onClose={handleCloseTutorial}
            />
          )}
        </Box>
      </Slide>
    </Box>
  );
};

export default TutorialContainer;