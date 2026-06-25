/**
 * File: RuleBasedNotice.tsx
 * Path: src/features/analytics/components/notices
 */

// src/features/analytics/components/notices/RuleBasedNotice.tsx

import React from 'react';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';
import type { RuleEvaluation, RuleSeverity } from '../../rules/types';

interface RuleBasedNoticeProps {
  notification: RuleEvaluation;
}

// Severity styling configuration
const severityConfig: Record<RuleSeverity, {
  containerClass: string,
  textClass: string,
  icon: React.ReactNode
}> = {
  'error': {
    containerClass: 'bg-red-50 border-red-200',
    textClass: 'text-red-800',
    icon: <AlertCircle className="h-5 w-5 text-red-600" />
  },
  'warning': {
    containerClass: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-800',
    icon: <AlertTriangle className="h-5 w-5 text-amber-600" />
  },
  'info': {
    containerClass: 'bg-blue-50 border-blue-200',
    textClass: 'text-blue-800',
    icon: <Info className="h-5 w-5 text-blue-600" />
  }
};

export const RuleBasedNotice: React.FC<RuleBasedNoticeProps> = ({ 
  notification 
}) => {
  if (!notification.triggered || !notification.message) {
    return null;
  }

  // Get styling based on severity
  const { 
    containerClass, 
    textClass, 
    icon 
  } = severityConfig[notification.severity] || severityConfig.info;

  // Split multi-line messages
  const messages = notification.message.split('\n');

  return (
    <div className="space-y-3">
      {messages.map((message, index) => (
        <div 
          key={`${notification.ruleId}-${index}`}
          className={`border rounded-md p-4 ${containerClass}`}
          role="alert"
          aria-live="polite"
        >
          <div className="flex">
            <div className="flex-shrink-0">
              {icon}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${textClass}`}>
                {message}
              </p>
              {notification.metadata?.recommendedAction && (
                <p className="mt-2 text-sm">
                  {notification.metadata.recommendedAction}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};