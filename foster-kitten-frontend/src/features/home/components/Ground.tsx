/**
 * File: Ground.tsx
 * Path: src/features/home/components
 */

// src/features/home/components/Ground.tsx

import React, { useEffect, useState } from 'react';

interface GroundProps {
  /**
   * Base color of the ground - defaults to a concrete grey
   */
  color?: string;
  
  /**
   * Optional additional CSS classes
   */
  className?: string;
  
  /**
   * Height of the ground element
   */
  height?: number;
  
  /**
   * Whether to use night mode colors
   */
  isNightMode?: boolean;
}

// Function to generate bumps for the top edge
const generateEdgeBumps = () => {
  const segments = 40; // Number of segments along the edge
  const bumps: Array<{ position: number; height: number }> = [];
  
  for (let i = 0; i <= segments; i++) {
    // Calculate position along the edge (0-100%)
    const position = (i / segments) * 100;
    
    // Generate random bump height
    // Use a combination of random values and a curve function for more natural variation
    const baseOffset = Math.random() * 4 - 2; // Small random component (-2px to 2px)
    const sinOffset = Math.sin(i * 0.5) * 2; // Sine wave pattern for natural variation
    
    // Create more dramatic bumps occasionally
    const dramaticBump = Math.random() > 0.8 ? (Math.random() * 5 - 2.5) : 0;
    
    // Combine all factors for final height
    const height = baseOffset + sinOffset + dramaticBump;
    
    bumps.push({
      position,
      height
    });
  }
  
  return bumps;
};

// Function to generate flecks and blobs
const generateConcreteElements = (baseColor: string, isNightMode: boolean) => {
  // Convert hex to RGB for easier manipulation
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 174, g: 174, b: 174 }; // Default gray if parsing fails
  };
  
  const baseRgb = hexToRgb(baseColor);
  
  // Generate flecks - small spots with different shades
  const fleckCount = 150;
  const flecks = Array.from({ length: fleckCount }, (_, i) => {
    // Random position
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    
    // Random size (smaller for flecks)
    const size = Math.random() * 4 + 1;
    
    // Random shade variation - increased range for more contrast
    const shade = Math.random() * 70 - 35; // -35 to +35
    const opacity = Math.random() * 0.7 + 0.2; // 0.2 to 0.9
    
    return {
      left,
      top,
      size,
      color: `rgba(${baseRgb.r + shade}, ${baseRgb.g + shade}, ${baseRgb.b + shade}, ${opacity})`
    };
  });
  
  // Generate blobs - larger areas with subtle shade differences
  const blobCount = 35;
  const blobs = Array.from({ length: blobCount }, (_, i) => {
    // Random position
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    
    // Larger size for blobs
    const size = Math.random() * 70 + 30;
    
    // Subtle shade variation - increased slightly for more variation
    const shade = Math.random() * 40 - 20; // -20 to +20
    const opacity = Math.random() * 0.25 + 0.1; // 0.1 to 0.35
    
    return {
      left,
      top,
      size,
      color: `rgba(${baseRgb.r + shade}, ${baseRgb.g + shade}, ${baseRgb.b + shade}, ${opacity})`
    };
  });
  
  // Add a few darker/lighter specks for more contrast
  const accentCount = 25;
  const accents = Array.from({ length: accentCount }, (_, i) => {
    // Random position
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    
    // Small size for accent specks
    const size = Math.random() * 2 + 0.5;
    
    // Extreme shade variation for visible contrast
    const extreme = Math.random() > 0.5;
    const shade = extreme ? -60 - (Math.random() * 40) : 60 + (Math.random() * 40);
    const opacity = Math.random() * 0.5 + 0.5; // 0.5 to 1.0 for visibility
    
    return {
      left,
      top,
      size,
      color: `rgba(${baseRgb.r + shade}, ${baseRgb.g + shade}, ${baseRgb.b + shade}, ${opacity})`
    };
  });
  
  return { flecks, blobs, accents };
};

const Ground: React.FC<GroundProps> = ({
  color = '#AEAEAE',
  className = '',
  height = 120,
  isNightMode = false
}) => {
  const baseColor = isNightMode ? '#7A7A7A' : color;
  const [textureElements, setTextureElements] = useState<{ 
    flecks: Array<{left: number, top: number, size: number, color: string}>,
    blobs: Array<{left: number, top: number, size: number, color: string}>,
    accents: Array<{left: number, top: number, size: number, color: string}>
  }>({ flecks: [], blobs: [], accents: [] });
  
  const [edgeBumps, setEdgeBumps] = useState<Array<{position: number, height: number}>>([]);
  
  useEffect(() => {
    // Generate texture on mount and when isNightMode changes
    setTextureElements(generateConcreteElements(baseColor, isNightMode));
    setEdgeBumps(generateEdgeBumps());
  }, [baseColor, isNightMode]);
  
  return (
    <div 
      className={`fixed left-0 right-0 ${className} overflow-hidden`}
      style={{
        backgroundColor: baseColor,
        bottom: '60px',
        height: `${height}px`,
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.15)',
        zIndex: 1
      }}
      aria-hidden="true"
    >
      {/* Create the organic top edge using small divs */}
      {edgeBumps.map((bump, index) => (
        <div 
          key={`bump-${index}`}
          style={{
            position: 'absolute',
            left: `${bump.position}%`,
            top: `${bump.height}px`, // Negative values create bumps above the top edge
            width: `${100/edgeBumps.length * 1.5}%`, // Slightly wider than needed to avoid gaps
            height: '10px', // Height of the bump/divot
            backgroundColor: baseColor,
            boxShadow: bump.height < 0 ? 'none' : `0px -2px 3px rgba(0,0,0,0.1)`, // Shadow for bumps that go down
            borderTopLeftRadius: '2px',
            borderTopRightRadius: '2px',
            zIndex: 2
          }}
        />
      ))}
      
      {/* Add some extra debris/pebbles near the top edge */}
      {Array.from({ length: 25 }).map((_, index) => {
        const left = Math.random() * 100;
        const top = Math.random() * 8 - 4; // Position near the top edge
        const size = Math.random() * 3 + 1;
        const shade = Math.random() * 60 - 30;
        const baseRgb = hexToRgb(baseColor);
        
        function hexToRgb(hex: string) {
          const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
          return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
          } : { r: 174, g: 174, b: 174 };
        }
        
        return (
          <div
            key={`debris-${index}`}
            style={{
              position: 'absolute',
              left: `${left}%`,
              top: `${top}px`,
              width: `${size}px`,
              height: `${size}px`,
              backgroundColor: `rgba(${baseRgb.r + shade}, ${baseRgb.g + shade}, ${baseRgb.b + shade}, 0.8)`,
              borderRadius: '50%',
              zIndex: 3
            }}
          />
        );
      })}
      
      {/* Render the blobs (larger, subtle variations) */}
      {textureElements.blobs.map((blob, index) => (
        <div
          key={`blob-${index}`}
          style={{
            position: 'absolute',
            left: `${blob.left}%`,
            top: `${blob.top}%`,
            width: `${blob.size}px`,
            height: `${blob.size}px`,
            backgroundColor: blob.color,
            borderRadius: '50%',
            filter: 'blur(10px)'
          }}
        />
      ))}
      
      {/* Render the flecks (small spots) */}
      {textureElements.flecks.map((fleck, index) => (
        <div
          key={`fleck-${index}`}
          style={{
            position: 'absolute',
            left: `${fleck.left}%`,
            top: `${fleck.top}%`,
            width: `${fleck.size}px`,
            height: `${fleck.size}px`,
            backgroundColor: fleck.color,
            borderRadius: '50%'
          }}
        />
      ))}
      
      {/* Render the accent specks (high contrast for more interest) */}
      {textureElements.accents.map((accent, index) => (
        <div
          key={`accent-${index}`}
          style={{
            position: 'absolute',
            left: `${accent.left}%`,
            top: `${accent.top}%`,
            width: `${accent.size}px`,
            height: `${accent.size}px`,
            backgroundColor: accent.color,
            borderRadius: '50%'
          }}
        />
      ))}
    </div>
  );
};

export default Ground;