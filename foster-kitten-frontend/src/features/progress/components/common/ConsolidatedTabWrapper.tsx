/**
 * File: ConsolidatedTabWrapper.tsx
 * Path: src/features/progress/components/common
 */

// src/features/progress/components/ConsolidatedTabWrapper.tsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CircularProgress
} from '@mui/material';
import {
  Scale,
  Biotech,
  Thermostat,
  Add
} from '@mui/icons-material';
import type { ProgressEntryUI, ProgressTabType } from '@/types/core/progress';

interface ConsolidatedTabWrapperProps {
  children: React.ReactNode;
  entries: ProgressEntryUI[];
  tabType: ProgressTabType;
  isLoading: boolean;
  onAddEntry?: () => void;
}

/**
 * A consistent wrapper component for all progress tabs
 * Ensures consistent layout, loading states, and empty states
 */
const ConsolidatedTabWrapper: React.FC<ConsolidatedTabWrapperProps> = ({ 
  children, 
  entries, 
  tabType, 
  isLoading,
  onAddEntry
}) => {
  // Add state to track when to show the empty state message
  const [showEmptyMessage, setShowEmptyMessage] = useState(false);
  
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    // Only show the empty message after a delay and if we're sure there are no entries
    if (!isLoading && entries.length === 0) {
      timer = setTimeout(() => {
        setShowEmptyMessage(true);
      }, 1000); // 1 second delay
    } else {
      setShowEmptyMessage(false);
    }
    
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isLoading, entries.length]);

  // If loading, show a basic structure instead of nothing
  if (isLoading) {
    return (
      <Box sx={{ 
        minHeight: 200, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'grey.400' }}>
          <CircularProgress size={24} color="inherit" />
          <Typography variant="body2" color="inherit">Loading...</Typography>
        </Box>
      </Box>
    );
  }

  // Only show empty state message after the delay
  if (entries.length === 0) {
    // If not ready to show message yet, return null
    if (!showEmptyMessage) {
      return null;
    }
    
    const getEmptyStateContent = () => {
      switch (tabType) {
        case 'growth':
          return {
            title: 'No Weight Records Yet',
            message: 'Track your kitten\'s growth by adding weight entries.',
            icon: <Scale sx={{ fontSize: 48, color: 'grey.400' }} />
          };
        case 'stool':
          return {
            title: 'No Stool Records Yet',
            message: 'Keep track of your kitten\'s digestive health by recording stool observations.',
            icon: <Biotech sx={{ fontSize: 48, color: 'grey.400' }} />
          };
        case 'uri':
          return {
            title: 'No URI Records Yet',
            message: 'Track your kitten\'s upper respiratory infection symptoms.',
            icon: <Thermostat sx={{ fontSize: 48, color: 'grey.400' }} />
          };
        default:
          return {
            title: 'No Entries Yet',
            message: 'Get started by adding your first entry.',
            icon: <Scale sx={{ fontSize: 48, color: 'grey.400' }} />
          };
      }
    };

    const content = getEmptyStateContent();

    return (
      <Box sx={{ 
        minHeight: 300, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        p: 3
      }}>
        <Card sx={{ 
          maxWidth: 400, 
          width: '100%', 
          textAlign: 'center',
          boxShadow: 1,
          borderRadius: 2
        }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ mb: 3 }}>
              {content.icon}
            </Box>
            <Typography variant="h6" sx={{ mb: 2, color: 'text.primary', fontWeight: 600 }}>
              {content.title}
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
              {content.message}
            </Typography>
            {onAddEntry && (
              <Button
                variant="contained"
                onClick={onAddEntry}
                startIcon={<Add />}
                sx={{
                  backgroundColor: '#7c3aed',
                  borderRadius: 3,
                  px: 3,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: '#6d28d9'
                  }
                }}
              >
                Add Entry
              </Button>
            )}
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1, sm: 1.5 } }}>
      {children || (
        <Box sx={{ 
          minHeight: 200, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center' 
        }}>
          <Typography variant="body2" sx={{ color: 'grey.400' }}>
            No content to display
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ConsolidatedTabWrapper;