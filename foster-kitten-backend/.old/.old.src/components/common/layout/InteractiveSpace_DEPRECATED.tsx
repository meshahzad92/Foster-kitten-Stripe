/**
 * File: InteractiveSpace_DEPRECATED.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/InteractiveSpace.tsx
import React, { ReactNode } from 'react';
import SafeArea from './SafeArea';

interface InteractiveSpaceProps {
  children: ReactNode;
  isNightMode?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * A container component for the interactive elements of the application
 * that maintains proper spacing and respects safe areas on different devices.
 * 
 * This container is designed to sit between the header and footer, providing
 * a consistent space for interactive elements that adapts to different screens
 * and device safe areas.
 */
const InteractiveSpace: React.FC<InteractiveSpaceProps> = ({
  children,
  isNightMode = false,
  className = '',
  style = {}
}) => {
  return (
    <SafeArea 
      position="both" 
      className={`relative flex flex-col w-full 
                 transition-colors duration-300 ${className}`}
    >
      <div 
        className="flex-grow flex flex-col relative z-10"
        style={{
          ...style,
          // Ensure this container takes available space but respects headers/footers
          minHeight: 'calc(100vh - 120px)' // Adjust based on your header/footer heights
        }}
      >
        {/* Interactive content container */}
        <div className="flex-grow relative w-full">
          {children}
        </div>
      </div>
    </SafeArea>
  );
};

export default InteractiveSpace;