/**
 * File: QuoteBox.tsx
 * Path: src/features/home/components
 */

// src/features/home/components/QuoteBox.tsx

import React, { useState, useRef, useEffect } from 'react';

interface QuoteBoxProps {
  Logo: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  quotes: string[];
}

const QuoteBox: React.FC<QuoteBoxProps> = ({ Logo, quotes }) => {
  // Define all state variables together at the top
  const [currentQuote, setCurrentQuote] = useState<string>('');
  const [showQuote, setShowQuote] = useState<boolean>(false);
  const [opacity, setOpacity] = useState<number>(0);
  const [scale, setScale] = useState<number>(0.8);
  const [cloudPosition, setCloudPosition] = useState({ x: 0, y: 0, width: 0 });
  
  // Wave durations array (in milliseconds)
  const waveDurations = [5000, 5500, 6000, 6500, 7000, 7500];
  const [currentDuration, setCurrentDuration] = useState<number>(6000); // Default duration
  
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  
  // SVG path for a cloud shape
  const cloudPath = "M0,50 Q10,30 30,40 Q40,10 60,20 Q80,5 100,20 Q120,0 140,20 Q160,10 180,30 Q200,15 220,35 Q240,20 240,50 Q260,35 270,50 Q270,70 250,75 Q260,90 240,95 Q245,110 225,105 Q220,120 200,110 Q190,125 170,115 Q155,130 140,120 Q120,135 100,120 Q80,130 65,115 Q50,125 35,110 Q15,120 10,100 Q-5,110 0,90 Q-15,80 0,70 Q-10,55 0,50";
  
  useEffect(() => {
    // Function to calculate and set the position of the cloud
    const calculatePosition = () => {
      if (!containerRef.current) return;
      
      // Get the container dimensions
      const containerRect = containerRef.current.getBoundingClientRect();
      const containerWidth = containerRect.width;
      const containerHeight = containerRect.height;
      
      // Based on provided measurements:
      // - The front of the box is the lower 66% of the logo
      // - It's about 10% in from the right and left sides
      
      const boxFrontWidth = containerWidth * 0.8;   // 100% - (10% * 2) = 80% of total width
      const boxFrontHeight = containerHeight * 0.33; // Lower 33% of the SVG's height (half of 66%)
      const boxFrontTop = containerHeight * 0.67;   // Starting at 67% from the top (100% - 33%)
      
      setCloudPosition({
        x: containerWidth * 0.5,              // Center horizontally
        y: containerHeight * 0.15,            // Position higher above the kitten's head
        width: containerWidth * 0.65,         // Reduced from 0.7 to 0.65
      });
    };
    
    // Calculate position initially
    calculatePosition();
    
    // Recalculate on resize
    window.addEventListener('resize', calculatePosition);
    
    // Add a short delay calculation to handle any rendering delays
    const timer = setTimeout(calculatePosition, 200);
    
    return () => {
      window.removeEventListener('resize', calculatePosition);
      clearTimeout(timer);
    };
  }, []);
  
  // Wave animation function
  const animateWave = (timestamp: number) => {
    if (startTimeRef.current === null) {
      startTimeRef.current = timestamp;
    }
    
    const elapsed = timestamp - startTimeRef.current;
    const duration = currentDuration; // Use randomly selected duration
    
    // Use sine wave for smooth in and out with no hold
    // sin(0) = 0, sin(π/2) = 1, sin(π) = 0
    const progress = Math.sin((Math.PI * elapsed) / duration);
    
    // Apply to opacity (max 0.8) and scale (0.8 to 1.0)
    setOpacity(progress * 0.8);
    setScale(0.8 + (progress * 0.2));
    
    if (elapsed < duration) {
      // Continue animation
      animationRef.current = requestAnimationFrame(animateWave);
    } else {
      // Animation complete
      setShowQuote(false);
      setOpacity(0);
      setScale(0.8);
      startTimeRef.current = null;
    }
  };
  
  const handleBoxClick = (e: React.MouseEvent) => {
    if (!showQuote) {
      // Select a random quote
      const randomIndex = Math.floor(Math.random() * quotes.length);
      setCurrentQuote(quotes[randomIndex]);
      
      // Select a random duration
      const randomDurationIndex = Math.floor(Math.random() * waveDurations.length);
      const selectedDuration = waveDurations[randomDurationIndex];
      setCurrentDuration(selectedDuration);
      
      // Start animation
      setShowQuote(true);
      startTimeRef.current = null;
      animationRef.current = requestAnimationFrame(animateWave);
    }
  };
  
  // Clean up animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);
  
  return (
    <div className="relative w-full h-full" ref={containerRef}>
      {/* Logo container with full height */}
      <div className="w-full h-full relative" style={{ height: '200px' }}>
        {/* Logo component that fills the container */}
        <Logo style={{ width: '100%' }} />
        
        {/* Click zone overlay that covers only the top half */}
        <div 
          className="cursor-pointer absolute top-0 left-0 w-full"
          onClick={handleBoxClick}
          style={{ 
            height: '50%',  // Only cover the top half of the logo
            zIndex: 5      // Make sure it's above the logo to capture clicks
          }}
        />
      </div>
      
      {showQuote && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: `${cloudPosition.x - cloudPosition.width/2}px`,
            top: `${cloudPosition.y - cloudPosition.width*0.25}px`,
            width: `${cloudPosition.width}px`,
            height: `${cloudPosition.width * 0.6}px`,
            zIndex: 10,
            opacity: opacity,
            transform: `scale(${scale})`,
            transition: 'none'
          }}
        >
          {/* Pink cloud with gold border */}
          <svg 
            width="100%" 
            height="100%" 
            viewBox="0 0 270 130" 
            preserveAspectRatio="xMidYMid meet"
            style={{ 
              filter: "drop-shadow(0px 3px 5px rgba(0,0,0,0.2))",
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              overflow: "visible"
            }}
          >
            {/* Cloud shape with pink fill and gold stroke */}
            <path 
              d={cloudPath} 
              fill="#FFCCE5" 
              stroke="#FFD700" 
              strokeWidth="4"
            />
          </svg>
          
          {/* Text inside cloud */}
          <div 
            className="flex justify-start items-center absolute"
            style={{
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "80%",
              fontSize: `${Math.max(cloudPosition.width * 0.06, 14)}px`,
              fontWeight: "bold",
              color: "#8E3B62", // Darker pink for text
              textShadow: "0px 0px 2px #fff", // White text shadow for readability
              textAlign: "left" // Explicitly set left alignment
            }}
          >
            {currentQuote}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuoteBox;