/**
 * File: LoadingSpinner_DEPRECATED.tsx
 * Path: src/components/common/ui
 */

// src/components/common/ui/LoadingSpinner.tsx
import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  label?: string;
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'primary',
  label,
  className = ''
}) => {
  // Determine size class
  const sizeClass = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10'
  }[size];

  // Determine color class
  const colorClass = {
    primary: 'text-green-500',
    secondary: 'text-amber-500',
    white: 'text-white'
  }[color];

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`animate-spin rounded-full border-2 border-t-transparent ${sizeClass} ${colorClass}`} />
      {label && (
        <span className="mt-2 text-sm text-gray-500">{label}</span>
      )}
    </div>
  );
};

export default LoadingSpinner;