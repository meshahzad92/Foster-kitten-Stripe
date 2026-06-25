/**
 * File: TutorialMessage.tsx
 * Path: src/components/common/tutorial
 * 
 * A simplified version of ContextualMessage specifically for tutorials
 * with a single container and better mobile responsiveness
 */

import React, { ReactNode } from 'react';
import {
  Paper,
  Box,
  Typography,
  Divider
} from '@mui/material';

interface TutorialMessageProps {
  title?: string;
  children: ReactNode;
  icon?: ReactNode;
  sx?: object;
}

const TutorialMessage: React.FC<TutorialMessageProps> = ({
  title,
  children,
  icon,
  sx = {},
}) => {
  return (
    <Paper
      elevation={2}
      sx={{
        borderRadius: 2,
        border: '1px solid #e0e0e0', // neutral-200 equivalent
        p: { xs: 2, md: 3 },
        textAlign: 'left',
        width: '100%',
        ...sx
      }}
    >
      {(title || icon) && (
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              mb: 2.5,
              pb: 1.5
            }}
          >
            {icon && (
              <Box
                sx={{
                  mr: 1.5,
                  color: '#1565c0', // primary-800 equivalent
                  display: 'flex'
                }}
              >
                {icon}
              </Box>
            )}
            {title && (
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: '#424242', // neutral-800 equivalent
                  letterSpacing: '-0.025em',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1
                }}
              >
                {title}
              </Typography>
            )}
          </Box>
          <Divider sx={{ mb: 2.5, borderColor: '#f5f5f5' }} />
        </Box>
      )}
      
      <Box
        sx={{
          color: '#616161', // neutral-700 equivalent
          fontSize: '1rem',
          '& > *:not(:last-child)': {
            mb: 1.5
          }
        }}
      >
        {children}
      </Box>
    </Paper>
  );
};

export default TutorialMessage;