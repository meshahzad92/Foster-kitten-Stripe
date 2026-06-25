/**
 * File: textFormatter.tsx
 * Path: src/utils/formatting
 */

import React from 'react';

export const formatText = (text: string) => {
    // Split the text into segments that are bold and not bold
    const segments = text.split(/(\*\*.*?\*\*|__.*?__)/g);
    
    return segments.map((segment, index) => {
      // Check if segment is wrapped in ** or __
      if (segment.startsWith('**') && segment.endsWith('**')) {
        return <strong key={index}>{segment.slice(2, -2)}</strong>;
      }
      if (segment.startsWith('__') && segment.endsWith('__')) {
        return <strong key={index}>{segment.slice(2, -2)}</strong>;
      }
      // Only return spans for non-empty segments
      return segment ? <span key={index}>{segment}</span> : null;
    });
};