/**
 * File: ErrorMessage.tsx
 * Path: src/components/common/ui
 */

import React from 'react';
import {
  Alert,
  AlertTitle,
  Button,
  Box,
  Typography,
  Stack
} from '@mui/material';
import {
  Info as InfoIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { EnhancedServiceError, isRecoverableError, isRetryableError } from '@/types/shared/responses';

interface ErrorMessageProps {
  /**
   * The error to display
   */
  error: EnhancedServiceError;
  
  /**
   * Optional callback when the retry button is clicked
   */
  onRetry?: () => void;
  
  /**
   * Optional callback when the dismiss button is clicked
   */
  onDismiss?: () => void;
  
  /**
   * Whether to show the dismiss button
   */
  showDismiss?: boolean;
  
  /**
   * Additional CSS class names
   */
  className?: string;
}

/**
 * A component that displays enhanced error messages with recovery suggestions
 */
export function ErrorMessage({ 
  error, 
  onRetry, 
  onDismiss,
  showDismiss = true,
  className = ''
}: ErrorMessageProps) {
  // Determine the appropriate icon based on error type
  const hasRecovery = !!error.recovery;
  
  return (
    <Alert 
      severity={hasRecovery ? "info" : "error"}
      icon={hasRecovery ? <InfoIcon /> : <WarningIcon />}
      sx={{ 
        mb: 2,
        '& .MuiAlert-message': {
          width: '100%'
        }
      }}
    >
      <AlertTitle sx={{ fontSize: '0.875rem', fontWeight: 600, mb: 0.5 }}>
        {hasRecovery ? 'There was a small issue' : 'Error occurred'}
      </AlertTitle>
      
      <Stack spacing={1}>
        <Typography variant="body2">
          {error.message}
        </Typography>
        
        {/* Show recovery suggestion if available */}
        {error.recovery && (
          <Typography variant="body2" color="text.secondary">
            <Typography component="span" sx={{ fontWeight: 500 }}>Suggestion: </Typography>
            {error.recovery}
          </Typography>
        )}
        
        {/* Show error code for debugging */}
        <Typography variant="caption" color="text.disabled">
          Code: {error.code}
        </Typography>
        
        {/* Action buttons */}
        {(error.canRetry || showDismiss) && (
          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
            {error.canRetry && onRetry && (
              <Button 
                variant="outlined"
                size="small"
                onClick={onRetry}
                startIcon={<RefreshIcon />}
                sx={{
                  fontSize: '0.75rem',
                  py: 0.5,
                  px: 1.5
                }}
              >
                Retry
              </Button>
            )}
            
            {showDismiss && onDismiss && (
              <Button 
                variant="text"
                size="small"
                onClick={onDismiss}
                sx={{
                  fontSize: '0.75rem',
                  py: 0.5,
                  px: 1.5,
                  color: 'text.secondary'
                }}
              >
                Dismiss
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Alert>
  );
}

/**
 * A component that displays errors from service responses
 */
export function ServiceErrorMessage({
  response,
  onRetry,
  onDismiss,
  showDismiss = true,
  className = ''
}: {
  response: any;
  onRetry?: () => void;
  onDismiss?: () => void;
  showDismiss?: boolean;
  className?: string;
}) {
  if (!response || !response.error) {
    return null;
  }
  
  // Check if retry is possible based on error type
  const canRetry = isRetryableError(response);
  
  return (
    <ErrorMessage
      error={response.error}
      onRetry={canRetry ? onRetry : undefined}
      onDismiss={onDismiss}
      showDismiss={showDismiss}
      className={className}
    />
  );
}