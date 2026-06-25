/**
 * File: TutorialMenu.tsx
 * Path: src/components/common/tutorial
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  Grow
} from '@mui/material';
import { MenuBook } from '@mui/icons-material';

interface TutorialMenuProps {
  topics: {
    id: string;
    title: string;
  }[];
  onSelectTopic: (topicId: string) => void;
}

const TutorialMenu: React.FC<TutorialMenuProps> = ({ topics, onSelectTopic }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Box
      sx={{
        p: 1,
        transform: isVisible ? 'scaleY(1)' : 'scaleY(0.95)',
        opacity: isVisible ? 1 : 0,
        transformOrigin: 'top',
        transition: 'all 0.3s ease-out'
      }}
    >
      {/* Header */}
      <Box sx={{ p: 2, mb: 1 }}>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 500,
            color: '#616161', // neutral-700 equivalent
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <MenuBook sx={{ fontSize: 16, mr: 1 }} />
          Help & Tutorials
        </Typography>
      </Box>
      
      <Divider sx={{ mb: 1 }} />

      {/* Topics List */}
      <List sx={{ py: 0 }}>
        {topics.map((topic, index) => (
          <Grow
            key={topic.id}
            in={isVisible}
            timeout={200}
            style={{
              transitionDelay: isVisible ? `${Math.min(index * 50, 300)}ms` : '0ms'
            }}
          >
            <ListItemButton
              onClick={() => onSelectTopic(topic.id)}
              sx={{
                borderRadius: 1,
                mx: 1,
                mb: 0.5,
                py: 1,
                px: 2,
                '&:hover': {
                  backgroundColor: '#f5f5f5' // neutral-100 equivalent
                },
                '&:last-child': {
                  mb: 1
                }
              }}
            >
              <ListItemText
                primary={topic.title}
                primaryTypographyProps={{
                  variant: 'body2',
                  sx: { color: '#616161' } // neutral-700 equivalent
                }}
              />
            </ListItemButton>
          </Grow>
        ))}
      </List>
    </Box>
  );
};

export default TutorialMenu;