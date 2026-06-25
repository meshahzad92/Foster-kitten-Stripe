/**
 * File: Alert.tsx
 * Path: src/components/common/ui
 */

import React from 'react';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive';
  children: React.ReactNode;
}

export const Alert: React.FC<AlertProps> = ({ 
  variant = 'default', 
  className = '', 
  children,
  ...props 
}) => {
  const variantClasses = {
    default: 'bg-blue-50 text-blue-700 border-blue-100',
    destructive: 'bg-red-50 text-red-700 border-red-100'
  };

  return (
    <div
      role="alert"
      className={`rounded-lg border p-4 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const AlertDescription: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div
    className={`text-sm ${className}`}
    {...props}
  >
    {children}
  </div>
);

export default Alert;