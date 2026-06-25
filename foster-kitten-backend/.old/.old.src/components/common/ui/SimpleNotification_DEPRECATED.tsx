/**
 * File: SimpleNotification_DEPRECATED.tsx
 * Path: src/components/common/ui
 */

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface NotificationProps {
  message: string;
  type: 'success' | 'error';
  onDismiss: () => void;
  duration?: number;
}

const SimpleNotification: React.FC<NotificationProps> = ({
  message,
  type,
  onDismiss,
  duration = 3000
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  const bgColor = type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200';
  const textColor = type === 'success' ? 'text-green-800' : 'text-red-800';

  return (
    <div className={`flex items-center justify-between p-4 rounded-lg border ${bgColor} shadow-lg`}>
      <span className={`text-sm font-medium ${textColor}`}>{message}</span>
      <button
        onClick={onDismiss}
        className={`ml-4 ${textColor} hover:opacity-75 focus:outline-none`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default SimpleNotification;