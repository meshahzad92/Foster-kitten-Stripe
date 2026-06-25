/**
 * File: LogoSection_DEPRECATED.tsx
 * Path: src/components/common/components
 */

import React from 'react';
import DayLogo from '@/components/logos/DayLogo';

const LogoSection = () => {
  return (
    <div className="relative w-full max-w-xl mb-8">
      {/* Logo container with proper spacing */}
      <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 -mt-8 mr-8">
        <DayLogo />
      </div>
      
      {/* Text content with proper spacing to avoid logo overlap */}
      <div className="pr-32">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
          Health and Happiness for Every Kitten
        </h1>
        <p className="text-xl text-gray-600">
          Enhance your care: effortless one-handed patient logs, intuitive data visualizations, 
          smart notifications powered by Kitten AI, and rich educational resources in the Kitten Library.
        </p>
      </div>
    </div>
  );
};

export default LogoSection;