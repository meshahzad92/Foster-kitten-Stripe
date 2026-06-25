/**
 * File: ContentContainer.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/ContentContainer.tsx

import React, { ReactNode } from 'react';

interface ContentContainerProps {
  children: ReactNode;
  className?: string;
  transparent?: boolean;
}

const ContentContainer: React.FC<ContentContainerProps> = ({ 
  children, 
  className = '',
  transparent = false
}) => {
  return (
    <div className={`${transparent ? '' : 'bg-white'} shadow-sm rounded-lg p-3 pb-20 md:p-5 md:pb-20 ${className}`}>
      {children}
    </div>
  );
};

export default ContentContainer;