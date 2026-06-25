/**
 * File: SafeArea.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/SafeArea.tsx
import React, { ReactNode } from 'react';

interface SafeAreaProps {
  children: ReactNode;
  position?: 'top' | 'bottom' | 'both';
  className?: string;
}

const SafeArea: React.FC<SafeAreaProps> = ({ 
  children, 
  position = 'top',
  className = '' 
}) => {
  let paddingStyles = '';
  
  switch (position) {
    case 'top':
      paddingStyles = 'pt-safe'; // Tailwind safe-area-inset-top utility
      break;
    case 'bottom':
      paddingStyles = 'pb-safe'; // Tailwind safe-area-inset-bottom utility
      break;
    case 'both':
      paddingStyles = 'pt-safe pb-safe';
      break;
  }
  
  return (
    <div className={`${paddingStyles} ${className}`}>
      {children}
    </div>
  );
};

export default SafeArea;