/**
 * File: ErrorState.tsx
 * Path: src/features/analytics/components
 */

// src/features/analytics/components/ErrorState.tsx

import React from 'react';
import { Alert, Button, Stack } from '@mui/material';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => (
  <Alert 
    severity="error"
    action={
      onRetry && (
        <Button 
          onClick={onRetry} 
          size="small" 
          variant="contained"
          sx={{ textTransform: 'none' }}
        >
          Retry
        </Button>
      )
    }
  >
    {message}
  </Alert>
);