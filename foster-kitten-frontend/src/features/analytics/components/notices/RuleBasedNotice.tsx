/**
 * File: RuleBasedNotice.tsx
 * Path: src/features/analytics/components/notices
 */

// src/features/analytics/components/notices/RuleBasedNotice.tsx

import React from 'react';
import { Alert, Stack, Typography } from '@mui/material';
import type { RuleEvaluation, RuleSeverity } from '../../rules/types';

interface RuleBasedNoticeProps {
  notification: RuleEvaluation;
}

// Map severity to Material UI Alert severity
const severityMap: Record<RuleSeverity, 'error' | 'warning' | 'info'> = {
  'error': 'error',
  'warning': 'warning',
  'info': 'info'
};

export const RuleBasedNotice: React.FC<RuleBasedNoticeProps> = ({ 
  notification 
}) => {
  if (!notification.triggered || !notification.message) {
    return null;
  }

  // Get Material UI severity
  const severity = severityMap[notification.severity] || 'info';

  // Split multi-line messages
  const messages = notification.message.split('\n');

  return (
    <Stack spacing={1.5}>
      {messages.map((message, index) => (
        <Alert 
          key={`${notification.ruleId}-${index}`}
          severity={severity}
          sx={{
            '& .MuiAlert-message': {
              width: '100%'
            }
          }}
        >
          <Typography 
            variant="body2" 
            component="div"
            sx={{ fontWeight: 500 }}
          >
            {message}
          </Typography>
          {notification.metadata?.recommendedAction && (
            <Typography 
              variant="body2" 
              sx={{ mt: 1, opacity: 0.9 }}
            >
              {notification.metadata.recommendedAction}
            </Typography>
          )}
        </Alert>
      ))}
    </Stack>
  );
};