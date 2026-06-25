/**
 * File: ContextualMessage.tsx
 * Path: src/components/common/ui
 */

// src/components/common/ui/ContextualMessage.tsx
import React, { ReactNode } from 'react';

export type MessageType = 'info' | 'action' | 'empty' | 'hint';

interface ContextualMessageProps {
  title?: string;
  children: ReactNode;
  type?: MessageType;
  icon?: ReactNode;
  action?: {
    text: string;
    onClick: () => void;
  };
  className?: string;
}

/**
 * A standardized component for displaying contextual messages throughout the application
 * with consistent styling that matches the application's garden-inspired aesthetic.
 */
const ContextualMessage: React.FC<ContextualMessageProps> = ({
  title,
  children,
  type = 'info',
  icon,
  action,
  className = '',
}) => {
  // Define color schemes based on message type
  const colorScheme = {
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-100',
      title: 'text-blue-700',
      text: 'text-blue-600',
      icon: 'text-blue-400',
    },
    action: {
      bg: 'bg-green-50',
      border: 'border-green-100',
      title: 'text-green-700',
      text: 'text-green-600',
      icon: 'text-green-400',
    },
    empty: {
      bg: 'bg-purple-50',
      border: 'border-purple-100',
      title: 'text-purple-700',
      text: 'text-purple-600',
      icon: 'text-purple-400',
    },
    hint: {
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      title: 'text-amber-700',
      text: 'text-amber-600',
      icon: 'text-amber-400',
    },
  };

  const colors = colorScheme[type];

  return (
    <div className={`p-4 md:p-6 ${className}`}>
      <div
        className={`rounded-lg ${colors.bg} border ${colors.border} p-4 md:p-5 shadow-sm mx-auto text-left`}
      >
        {icon && <div className={`mb-3 ${colors.icon} flex`}>{icon}</div>}
        
        {title && (
          <h3 className={`font-medium text-lg mb-2 ${colors.title}`}>{title}</h3>
        )}
        
        <div className="text-gray-700 text-base">
          {children}
        </div>
        
        {action && (
          <div className="mt-4">
            <button
              onClick={action.onClick}
              className={`px-4 py-2 rounded-lg bg-blue-50 border border-blue-100 
                        font-medium text-blue-700 hover:bg-blue-100 transition-colors`}
            >
              {action.text}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContextualMessage;