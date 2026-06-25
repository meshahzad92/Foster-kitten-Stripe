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
      // Changed to white background with better visual hierarchy
      bg: 'bg-white',
      border: 'border-neutral-200',
      title: 'text-neutral-800',
      text: 'text-neutral-600',
      icon: 'text-primary-800', // Using primary-800 for the icon
    },
  };

  const colors = colorScheme[type];

  return (
    <div className={`p-4 md:p-6 ${className}`}>
      <div
        className={`rounded-lg ${colors.bg} border ${colors.border} p-4 md:p-5 shadow-md mx-auto text-left`}
      >
        <div className="flex items-center mb-5 pb-3 border-b border-neutral-100">
          {icon && <div className={`mr-3 ${colors.icon} flex`}>{icon}</div>}
          
          {title && (
            <h3 className={`font-semibold text-lg ${colors.title} tracking-tight`}>{title}</h3>
          )}
        </div>
        
        <div className="text-neutral-700 text-base space-y-3 px-0.5">
          {children}
        </div>
        
        {action && (
          <div className="mt-5 pt-2 border-t border-neutral-100">
            <button
              onClick={action.onClick}
              className={`px-4 py-2 rounded-lg bg-neutral-100 border border-neutral-200 
                        font-medium text-neutral-700 hover:bg-neutral-200 transition-colors`}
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