/**
 * File: Sky.tsx
 * Path: src/features/home/components
 */

// src/features/home/components/Sky.tsx

import React, { useEffect, useState } from 'react';
import { StandaloneTrigger } from './ShootingStar'; // Import the shooting star trigger
import { StandaloneUfoTrigger } from './UFO'; // Import the UFO trigger
import { StandaloneGhostFlowers } from './GhostFlowers'; // Import the ghost flowers

interface SkyProps {
  /**
   * Whether to use night mode
   */
  isNightMode?: boolean;
  
  /**
   * Bottom position of the sky (to align with ground)
   */
  bottomPosition?: string;
  
  /**
   * Optional additional CSS classes
   */
  className?: string;
}

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
}

interface MoonProps {
  x: number;
  y: number;
  size: number;
  phase: number; // 0-1 (0: new moon, 0.5: full moon, 1: new moon)
}

const Sky: React.FC<SkyProps> = ({
  isNightMode = false,
  bottomPosition = '180px',
  className = ''
}) => {
  const [stars, setStars] = useState<Star[]>([]);
  const [moon, setMoon] = useState<MoonProps | null>(null);
  const [twinkle, setTwinkle] = useState(0);
  
  // Generate stars and moon on mount or when night mode changes
  useEffect(() => {
    if (isNightMode) {
      // Generate between 40-60 stars
      const starCount = Math.floor(Math.random() * 20) + 40;
      const newStars: Star[] = [];
      
      for (let i = 0; i < starCount; i++) {
        newStars.push({
          id: i,
          x: Math.random() * 100, // Position (0-100%)
          y: Math.random() * 90, // Keep away from bottom
          size: Math.random() * 2 + 1, // Size (1-3px)
          opacity: Math.random() * 0.5 + 0.3, // Opacity (0.3-0.8)
          twinkleSpeed: Math.random() * 3 + 1 // Twinkle animation speed (1-4s)
        });
      }
      
      setStars(newStars);
      
      // Generate moon properties
      setMoon({
        x: Math.random() * 30 + 65, // Position in right part of sky (65-95%)
        y: Math.random() * 20 + 10, // Position in upper part (10-30%)
        size: Math.random() * 10 + 30, // Size (30-40px)
        phase: Math.random() * 0.5 + 0.3 // Visible phase (0.3-0.8)
      });
      
      // Start twinkle animation
      const twinkleInterval = setInterval(() => {
        setTwinkle(prev => (prev + 1) % 1000); // Cycle to create twinkle effect
      }, 1000);
      
      return () => clearInterval(twinkleInterval);
    } else {
      // Clear stars and moon when not in night mode
      setStars([]);
      setMoon(null);
    }
  }, [isNightMode]);
  
  // Sky colors based on mode
  const skyStyle = {
    backgroundColor: isNightMode 
      ? 'rgb(20, 24, 40)' // Dark blue for night
      : 'rgb(220, 240, 255)', // Light blue for day
    background: isNightMode 
      ? 'linear-gradient(to top, rgb(20, 24, 40), rgb(10, 10, 30))' // Gradient for night
      : 'linear-gradient(to top, rgb(220, 240, 255), rgb(190, 225, 255))' // Gradient for day
  };
  
  return (
    <div 
      className={`fixed left-0 right-0 top-0 ${className}`}
      style={{
        ...skyStyle,
        bottom: bottomPosition,
        zIndex: 0 // Below ground and content
      }}
      aria-hidden="true"
    >
      {/* Only add interactive elements in night mode */}
      {isNightMode && (
        <>
          {/* Shooting star trigger in upper-right */}
          <StandaloneTrigger />
          
          {/* UFO trigger in upper-left */}
          <StandaloneUfoTrigger />
          
          {/* Ghost flowers trigger in lower-right */}
          <StandaloneGhostFlowers />
        </>
      )}

      {/* Stars - only visible in night mode */}
      {isNightMode && stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity * (0.7 + 0.3 * Math.sin((twinkle / star.twinkleSpeed) * Math.PI)), // Twinkle effect
            boxShadow: `0 0 ${star.size * 2}px rgba(255, 255, 255, ${star.opacity * 0.7})`,
            transition: 'opacity 0.5s ease-in-out'
          }}
        />
      ))}
      
      {/* Moon - only visible in night mode */}
      {isNightMode && moon && (
        <div
          className="absolute rounded-full"
          style={{
            left: `${moon.x}%`,
            top: `${moon.y}%`,
            width: `${moon.size}px`,
            height: `${moon.size}px`,
            backgroundColor: 'rgba(230, 230, 210, 0.9)',
            boxShadow: `0 0 ${moon.size / 2}px rgba(230, 230, 210, 0.7)`,
            // Create moon phase using a radial gradient
            backgroundImage: `radial-gradient(circle at ${moon.phase * 100}% 50%, transparent 0%, transparent ${Math.abs(0.5 - moon.phase) * 200}%, rgba(230, 230, 210, 0.9) ${Math.abs(0.5 - moon.phase) * 200 + 1}%)`,
            zIndex: 1
          }}
        >
          {/* Moon craters for detail */}
          <div
            className="absolute rounded-full"
            style={{
              top: '20%',
              left: '30%',
              width: `${moon.size * 0.1}px`,
              height: `${moon.size * 0.1}px`,
              backgroundColor: 'rgba(200, 200, 180, 0.8)'
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              top: '50%',
              left: '60%',
              width: `${moon.size * 0.15}px`,
              height: `${moon.size * 0.15}px`,
              backgroundColor: 'rgba(200, 200, 180, 0.8)'
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              top: '70%',
              left: '40%',
              width: `${moon.size * 0.08}px`,
              height: `${moon.size * 0.08}px`,
              backgroundColor: 'rgba(200, 200, 180, 0.8)'
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Sky;