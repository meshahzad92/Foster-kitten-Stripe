/**
 * File: EmptyStateMessage.tsx
 * Path: src/components/common/ui
 */

// src/components/common/ui/EmptyStateMessage.tsx
import React, { ReactNode } from 'react';
import ContextualMessage from './ContextualMessage';
import { AddCircleOutline } from '@mui/icons-material';

interface EmptyStateMessageProps {
  title?: string;
  message: string;
  instructions?: ReactNode;
  actionText?: string;
  onAction?: () => void;
  icon?: ReactNode;
  className?: string;
}

/**
 * A specialized component for displaying empty state messages
 * with optional instructions and actions.
 */
const EmptyStateMessage: React.FC<EmptyStateMessageProps> = ({
  title,
  message,
  instructions,
  actionText,
  onAction,
  icon = <AddCircleOutline sx={{ fontSize: 32 }} />,
  className = '',
}) => {
  // Ensure we have both actionText and a valid onAction function
  const action = actionText && typeof onAction === 'function' ? {
    text: actionText,
    onClick: onAction,
  } : undefined;

  return (
    <ContextualMessage
      title={title}
      type="empty"
      icon={icon}
      action={action}
      className={`text-left ${className}`}
    >
      <p className="mb-3">{message}</p>
      {instructions && (
        <div className="mt-4">
          {instructions}
        </div>
      )}
    </ContextualMessage>
  );
};

export default EmptyStateMessage;