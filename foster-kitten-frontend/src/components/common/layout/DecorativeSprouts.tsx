/**
 * File: DecorativeSprouts.tsx
 * Path: src/components/common/layout
 */

import React, { useEffect, useState, useRef } from 'react';

// Define the type for a sprout object
interface Sprout {
  id: number;
  type: 'flower' | 'sprout';
  position: number;
  height: number;
  growDelay: number;
  color: string;
  rotation: number;
  opacity: number;
  bunchIndex: number; // Which bunch this sprout belongs to
  bunchOffset: number; // Position offset within the bunch
}

// This component creates the decorative sprouts and flowers
interface DecorativeSpoutsProps {
  baseOpacity?: number; // Default opacity level (0-1)
  bunchCount?: number; // Number of bunches to create
  centerWeighted?: boolean; // Whether to concentrate sprouts in the center
  reserveCorners?: boolean; // Whether to keep corners clear
  maxSproutsPerBunch?: number; // Maximum number of sprouts per bunch
  containerClassName?: string; // Optional class for the container
  leftOffset?: number; // Left offset percentage (0-100)
  rightOffset?: number; // Right offset percentage (0-100)
  adaptToContainer?: boolean; // Whether to adapt to container width
}

const DecorativeSprouts: React.FC<DecorativeSpoutsProps> = ({ 
  baseOpacity = 0.22, 
  bunchCount = 2,
  centerWeighted = true,
  reserveCorners = true,
  maxSproutsPerBunch = 4,
  containerClassName = "",
  leftOffset = 0,
  rightOffset = 0,
  adaptToContainer = true
}) => {
  const [sprouts, setSprouts] = useState<Sprout[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  
  // Measure container width on mount and resize
  useEffect(() => {
    if (!adaptToContainer) return;
    
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    
    // Initial measurement
    updateWidth();
    
    // Setup resize observer
    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      resizeObserver.disconnect();
    };
  }, [adaptToContainer]);
  
  // Create random sprouts on component mount or when container width changes
  useEffect(() => {
    // If we're adapting to the container width and it's too narrow, don't show sprouts
    if (adaptToContainer && containerWidth < 200) {
      setSprouts([]);
      return;
    }
    
    // Calculate the safe area for sprouts
    // The effective width is the percentage of space between left and right offsets
    const effectiveWidth = 100 - leftOffset - rightOffset;
    
    // Adjust bunch count based on available width if adaptToContainer is true
    let adjustedBunchCount = bunchCount;
    if (adaptToContainer) {
      // Reduce bunches for narrower containers
      if (containerWidth < 400) {
        adjustedBunchCount = 1;
      } else if (containerWidth < 800) {
        adjustedBunchCount = Math.min(2, bunchCount);
      }
    }
    
    const newSprouts: Sprout[] = [];
    
    // Create bunches
    for (let bunchIndex = 0; bunchIndex < adjustedBunchCount; bunchIndex++) {
      // Determine the center position of this bunch within the effective width
      let centerPosition;
      
      if (centerWeighted) {
        // Create bunches more toward the center
        if (adjustedBunchCount === 1) {
          // Single bunch in the center of the effective area
          centerPosition = leftOffset + (effectiveWidth / 2);
        } else {
          // Calculate the position to fall within the center 30% of the effective width
          const centerStart = leftOffset + (effectiveWidth * 0.35);
          const centerEnd = leftOffset + (effectiveWidth * 0.65);
          const step = (centerEnd - centerStart) / (adjustedBunchCount - 1);
          centerPosition = centerStart + (step * bunchIndex);
        }
      } else {
        // More evenly distributed bunches within the effective area
        const cornerReserve = reserveCorners ? (effectiveWidth * 0.3) : 0;
        const usableWidth = effectiveWidth - (2 * cornerReserve);
        const step = usableWidth / (adjustedBunchCount + 1);
        centerPosition = leftOffset + cornerReserve + (step * (bunchIndex + 1));
      }
      
      // Adjust number of sprouts based on available width if adaptToContainer is true
      let adjustedMaxSprouts = maxSproutsPerBunch;
      if (adaptToContainer && containerWidth < 500) {
        adjustedMaxSprouts = Math.max(2, Math.floor(maxSproutsPerBunch / 2));
      }
      
      // How many sprouts per bunch - adjusted for container width
      const sproutsInBunch = Math.floor(Math.random() * adjustedMaxSprouts) + 2;
      
      // Create sprouts for this bunch
      for (let i = 0; i < sproutsInBunch; i++) {
        // Calculate a slightly random opacity based on the baseOpacity
        const randomOpacity = baseOpacity * (0.9 + Math.random() * 0.2);
        
        // Create a narrower offset for smaller containers
        const maxOffset = adaptToContainer && containerWidth < 500 ? 8 : 16;
        const bunchOffset = (Math.random() - 0.5) * maxOffset;
        
        // Sprouts further from the center of the bunch should be shorter
        const heightFactor = 1 - (Math.abs(bunchOffset) / maxOffset);
        
        // Make heights smaller for narrow containers
        let maxHeight = 23;
        let minHeight = 8;
        if (adaptToContainer && containerWidth < 500) {
          maxHeight = 18;
          minHeight = 6;
        }
        
        // Randomize sprout properties
        newSprouts.push({
          id: newSprouts.length,
          type: Math.random() > 0.4 ? 'flower' : 'sprout', // 60% flowers
          position: centerPosition + bunchOffset, // Position within the bunch
          height: (Math.random() * (maxHeight - minHeight) + minHeight) * heightFactor,
          growDelay: Math.random() * 1.5, // Random delay
          color: getRandomColor(),
          rotation: (Math.random() - 0.5) * 20, // Random rotation (-10 to 10 degrees)
          opacity: randomOpacity,
          bunchIndex,
          bunchOffset
        });
      }
    }
    
    setSprouts(newSprouts);
  }, [
    baseOpacity, bunchCount, centerWeighted, reserveCorners, 
    maxSproutsPerBunch, leftOffset, rightOffset, 
    adaptToContainer, containerWidth
  ]);
  
  // Function to get random colors for sprouts and flowers
  const getRandomColor = (): string => {
    const colors = [
      'from-green-400 to-green-600', // Green sprout
      'from-pink-400 to-pink-600',   // Pink flower
      'from-blue-400 to-blue-600',   // Blue flower
      'from-purple-400 to-purple-600', // Purple flower
      'from-yellow-400 to-yellow-500', // Yellow flower
      'from-red-400 to-red-600',     // Red flower
    ];
    
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <div 
      ref={containerRef}
      className={`relative overflow-visible pointer-events-none ${containerClassName}`}
      style={{ height: '30px' }}
    >
      {sprouts.map((sprout) => (
        <div
          key={sprout.id}
          className="absolute inline-block"
          style={{
            left: `${sprout.position}%`,
            bottom: 0,
            zIndex: 5, // Higher z-index to make sure it's visible
            transform: `rotate(${sprout.rotation}deg)`,
          }}
        >
          {sprout.type === 'sprout' ? (
            // Sprout - thicker for visibility
            <div 
              className={`w-1 bg-gradient-to-t ${sprout.color} rounded-full`}
              style={{
                height: `${sprout.height}px`,
                animationName: 'growSprout',
                animationDuration: '1.5s',
                animationTimingFunction: 'ease-out',
                animationFillMode: 'forwards',
                animationDelay: `${sprout.growDelay}s`,
                opacity: 0,
                '--final-opacity': sprout.opacity
              } as React.CSSProperties}
            />
          ) : (
            // Flower with stem and bloom - reduced size
            <div className="flex flex-col items-center">
              <div 
                className={`w-4 h-4 rounded-full bg-gradient-to-r ${sprout.color} flex items-center justify-center`}
                style={{
                  animationName: 'bloomFlower',
                  animationDuration: '1.5s',
                  animationTimingFunction: 'ease-out',
                  animationFillMode: 'forwards',
                  animationDelay: `${sprout.growDelay + 0.5}s`,
                  opacity: 0,
                  transform: 'scale(0)',
                  '--final-opacity': sprout.opacity
                } as React.CSSProperties}
              >
                <div className="w-1 h-1 rounded-full bg-yellow-300" />
              </div>
              <div 
                className={`w-0.5 bg-gradient-to-t from-green-400 to-green-600 rounded-full`}
                style={{
                  height: `${sprout.height}px`,
                  animationName: 'growSprout',
                  animationDuration: '1.5s',
                  animationTimingFunction: 'ease-out',
                  animationFillMode: 'forwards',
                  animationDelay: `${sprout.growDelay}s`,
                  opacity: 0,
                  '--final-opacity': sprout.opacity
                } as React.CSSProperties}
              />
            </div>
          )}
        </div>
      ))}
      
      {/* CSS Animations - using standard style element */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes growSprout {
            0% {
              height: 0;
              opacity: 0;
            }
            100% {
              opacity: var(--final-opacity, 0.22);
            }
          }
          
          @keyframes bloomFlower {
            0% {
              opacity: 0;
              transform: scale(0);
            }
            60% {
              transform: scale(1.2);
            }
            100% {
              opacity: var(--final-opacity, 0.22);
              transform: scale(1);
            }
          }
        `
      }} />
    </div>
  );
};

export default DecorativeSprouts;