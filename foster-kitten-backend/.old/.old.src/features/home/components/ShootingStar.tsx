/**
 * File: ShootingStar.tsx
 * Path: src/features/home/components
 */

// src/features/home/components/ShootingStar.tsx

import React, { useState, useRef, useEffect } from 'react';

// Component for the clickable zone that triggers the shooting star
interface ShootingStarTriggerProps {
  /**
   * Volume level for shooting star sound (0.0 to 1.0)
   * @default 0.01 - very subtle
   */
  volume?: number;
}

export const ShootingStarTrigger: React.FC<ShootingStarTriggerProps> = ({
  volume = 0.01 // Default to very subtle sound
}) => {
  const [stars, setStars] = useState<Array<{
    id: number;
    startX: number;
    startY: number;
    distance: number;
    brightness: number;
    angle: number;
    speed: number;
  }>>([]);
  
  const nextStarIdRef = useRef(1);
  const maxStarsRef = useRef(5); // Maximum number of stars that can be active at once
  const audioContextRef = useRef<AudioContext | null>(null);
  const volumeRef = useRef<number>(volume);

  // Update volume ref when prop changes
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Create or get audio context
  const getAudioContext = () => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        console.log('ShootingStar AudioContext created successfully');
        
        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().catch(err => {
            console.error('Failed to resume ShootingStar AudioContext:', err);
          });
        }
      } catch (error) {
        console.error('Failed to create ShootingStar AudioContext:', error);
      }
    }
    return audioContextRef.current;
  };

  // Clean up animation timeouts and audio context when component unmounts
  useEffect(() => {
    const cleanupFunctions: Array<() => void> = [];
    
    return () => {
      // Clean up any active audio nodes
      cleanupFunctions.forEach(cleanup => cleanup());
      
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(err => {
          console.error('Error closing ShootingStar audio context:', err);
        });
      }
    };
  }, []);

  // Using low register frequencies from the same scale family
  // These are bass tones that complement the wind chimes and UFO
  const shootingStarFrequencies = [
    // Bass frequencies - two octaves below the wind chimes
    82.41,   // E2
    98.00,   // G2
    110.00,  // A2
    123.47,  // B2
    146.83,  // D3
    164.81,  // E3
    196.00   // G3
  ];

  // Play a single bass tone for shooting star with much softer, lingering qualities
  const playShootingStarSound = (brightness: number, speed: number) => {
    try {
      const audioContext = getAudioContext();
      if (!audioContext) {
        console.error('No audio context available for shootingStar sound');
        return null;
      }
      
      // Verify audio context is in running state
      if (audioContext.state !== 'running') {
        console.warn('AudioContext not running, attempting to resume');
        audioContext.resume().catch(err => {
          console.error('Failed to resume AudioContext in shootingStar sound:', err);
        });
      }
      
      // Select a frequency - brighter stars get higher bass frequencies
      const frequencyIndex = Math.min(
        Math.floor(brightness * shootingStarFrequencies.length), 
        shootingStarFrequencies.length - 1
      );
      const frequency = shootingStarFrequencies[frequencyIndex];
      
      // Create oscillators
      const mainOscillator = audioContext.createOscillator();
      const subOscillator = audioContext.createOscillator();
      const padOscillator = audioContext.createOscillator(); // Additional soft pad-like oscillator
      
      // Create gain nodes
      const mainGain = audioContext.createGain();
      const subGain = audioContext.createGain();
      const padGain = audioContext.createGain();
      const masterGain = audioContext.createGain();
      
      // Create filters
      // Lowpass filter for warm bass character
      const lowpassFilter = audioContext.createBiquadFilter();
      lowpassFilter.type = 'lowpass';
      lowpassFilter.frequency.value = 400; // Lower cutoff for softer sound
      lowpassFilter.Q.value = 0.5; // Lower Q for gentler filter character
      
      // Set oscillator properties for ultra-soft bass
      mainOscillator.type = 'sine';
      mainOscillator.frequency.value = frequency;
      
      // Sub-oscillator for added bass depth
      subOscillator.type = 'sine';
      subOscillator.frequency.value = frequency / 2; // One octave lower
      
      // Pad oscillator for airy qualities
      padOscillator.type = 'sine';
      padOscillator.frequency.value = frequency * 1.5; // Higher harmonic
      
      // Set gain levels - all start at 0
      mainGain.gain.value = 0;
      subGain.gain.value = 0;
      padGain.gain.value = 0;
      
      // Master volume - significantly reduced for a much softer sound
      // Use even lower volume for softer effect
      masterGain.gain.value = volumeRef.current * (0.3 + (brightness * 0.2));
      
      // Connect the audio path
      mainOscillator.connect(mainGain);
      subOscillator.connect(subGain);
      padOscillator.connect(padGain);
      
      mainGain.connect(lowpassFilter);
      subGain.connect(lowpassFilter);
      padGain.connect(lowpassFilter);
      
      lowpassFilter.connect(masterGain);
      masterGain.connect(audioContext.destination);
      
      // Current time reference
      const now = audioContext.currentTime;
      
      // Base visual duration from star speed
      const visualDuration = (2200 - speed) / 1000; // 0.2-1.2s
      
      // Audio duration much longer than visual duration for lingering effect
      // Sound continues long after the star has visually disappeared
      const audioDuration = visualDuration * 4; // 0.8-4.8s
      
      // Much slower attack for extremely gentle entry
      // Fade in very gradually - almost imperceptible entry
      const attackTime = 0.4; // 400ms slow attack
      mainGain.gain.setValueAtTime(0, now);
      mainGain.gain.linearRampToValueAtTime(0.7, now + attackTime);
      
      // Even slower attack for sub-bass
      subGain.gain.setValueAtTime(0, now);
      subGain.gain.linearRampToValueAtTime(0.4, now + (attackTime * 1.5)); // 600ms attack
      
      // Very slow pad entry for airy background
      padGain.gain.setValueAtTime(0, now);
      padGain.gain.linearRampToValueAtTime(0.2, now + (attackTime * 2)); // 800ms attack
      
      // Extremely subtle pitch movement - barely perceptible
      mainOscillator.frequency.setValueAtTime(frequency * 1.02, now); // Start slightly higher
      mainOscillator.frequency.exponentialRampToValueAtTime(frequency * 0.98, now + audioDuration); // End slightly lower
      
      subOscillator.frequency.setValueAtTime((frequency / 2) * 1.02, now);
      subOscillator.frequency.exponentialRampToValueAtTime((frequency / 2) * 0.98, now + audioDuration);
      
      // Pad oscillator moves in opposite direction for harmonic interest
      padOscillator.frequency.setValueAtTime(frequency * 1.5 * 0.98, now);
      padOscillator.frequency.exponentialRampToValueAtTime(frequency * 1.5 * 1.02, now + audioDuration);
      
      // Filter very gradually opens then slowly closes
      lowpassFilter.frequency.setValueAtTime(300, now);
      lowpassFilter.frequency.linearRampToValueAtTime(500, now + (audioDuration * 0.3));
      lowpassFilter.frequency.exponentialRampToValueAtTime(200, now + audioDuration);
      
      // Very long, gradual release - the key to the lingering effect
      // Hold the note for a while, then extremely slow fade out
      
      // Main tone holds then fades
      mainGain.gain.setValueAtTime(0.7, now + visualDuration);
      mainGain.gain.setValueAtTime(0.7, now + (audioDuration * 0.3)); // Hold
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + audioDuration);
      
      // Sub bass longer sustain
      subGain.gain.setValueAtTime(0.4, now + visualDuration);
      subGain.gain.setValueAtTime(0.4, now + (audioDuration * 0.4)); // Hold longer
      subGain.gain.exponentialRampToValueAtTime(0.001, now + audioDuration + 0.2);
      
      // Pad note lingers the longest
      padGain.gain.setValueAtTime(0.2, now + visualDuration);
      padGain.gain.setValueAtTime(0.2, now + (audioDuration * 0.5)); // Hold even longer
      padGain.gain.exponentialRampToValueAtTime(0.001, now + audioDuration + 0.5);
      
      // Start and stop oscillators
      mainOscillator.start(now);
      subOscillator.start(now);
      padOscillator.start(now);
      
      // Stop time includes extra buffer for the longest fade
      const stopTime = now + audioDuration + 1.0;
      mainOscillator.stop(stopTime);
      subOscillator.stop(stopTime);
      padOscillator.stop(stopTime);
      
      // Clean up
      const cleanup = () => {
        mainOscillator.disconnect();
        subOscillator.disconnect();
        padOscillator.disconnect();
        mainGain.disconnect();
        subGain.disconnect();
        padGain.disconnect();
        lowpassFilter.disconnect();
        masterGain.disconnect();
      };
      
      // Add cleanup to onended event and also return it
      mainOscillator.onended = cleanup;
      return cleanup;
    } catch (error) {
      console.error('Error playing shooting star sound:', error);
      return null;
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Don't add more stars if we've reached the maximum
    if (stars.length >= maxStarsRef.current) return;
    
    // Get click position relative to the element
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top;  // y position within the element
    
    // Convert to percentage for positioning
    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;
    
    // Generate random properties for this shooting star
    const brightness = Math.random() * 0.4 + 0.6; // Random brightness (60-100%)
    const speed = Math.random() * 1000 + 1000; // Random speed (1000-2000ms)
    
    const newStar = {
      id: nextStarIdRef.current++,
      startX: xPercent,
      startY: yPercent,
      distance: Math.random() * 60 + 40, // Random distance (40-100%)
      brightness,
      angle: Math.random() * 25 - 55, // Random angle (-55 to -30 degrees)
      speed
    };
    
    // Add the new star
    setStars(prev => [...prev, newStar]);
    
    // Play the shooting star sound
    const cleanup = playShootingStarSound(brightness, speed);
    if (cleanup) {
      // Store cleanup function if needed later
    }
    
    // Create an audio context to initialize audio system if needed
    getAudioContext();
    
    // Remove the star after animation completes
    // Note: Sound will continue to play after star disappears
    setTimeout(() => {
      setStars(prev => prev.filter(star => star.id !== newStar.id));
    }, newStar.speed + 100);
  };

  return (
    <>
      {/* Clickable area covering the upper right quarter of the screen */}
      <div 
        onClick={handleClick}
        style={{
          position: 'fixed',
          top: '0',
          right: '0',
          width: '50%',
          height: '50%',
          cursor: 'pointer',
          zIndex: 99,
        }}
        aria-label="Trigger shooting star"
      />
      
      {/* Render each active shooting star */}
      {stars.map(star => (
        <ShootingStar 
          key={star.id}
          startX={star.startX}
          startY={star.startY}
          distance={star.distance}
          brightness={star.brightness}
          angle={star.angle}
          speed={star.speed}
        />
      ))}
    </>
  );
};

// Add the styles to the document
const injectStyles = () => {
  // Create a unique ID for this instance's styles to prevent conflicts
  const styleId = 'shooting-star-styles';
  
  // Only add styles if they don't already exist
  if (!document.getElementById(styleId)) {
    const styleElement = document.createElement('style');
    styleElement.id = styleId;
    styleElement.innerHTML = `
      .shooting-star-container {
        position: fixed;
        top: 0;
        right: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 90;
        overflow: hidden;
      }
      
      .shooting-star {
        position: absolute;
        border-radius: 50%;
        transform-origin: center center;
        opacity: 0;
      }
      
      .shooting-star::before {
        content: '';
        position: absolute;
        top: 50%;
        right: 0;
        height: 2px;
        background: linear-gradient(to left, rgba(255, 255, 255, 0.9), transparent);
        transform-origin: right center;
        transform: translateY(-50%);
      }
    `;
    document.head.appendChild(styleElement);
  }
};

// Shooting star animation component
interface ShootingStarProps {
  startX: number;
  startY: number;
  distance: number;
  brightness: number;
  angle: number;
  speed: number;
}

export const ShootingStar: React.FC<ShootingStarProps> = ({
  startX,
  startY,
  distance,
  brightness,
  angle,
  speed
}) => {
  const starRef = useRef<HTMLDivElement>(null);

  // Inject global styles on first render
  useEffect(() => {
    injectStyles();
  }, []);

  // Create unique keyframes for this specific star's animation
  useEffect(() => {
    if (!starRef.current) return;

    // Create a unique ID for this star's animation
    const animationId = `shootingStar-${startX.toFixed(0)}-${startY.toFixed(0)}-${Date.now()}`;
    
    // Create unique keyframes for this star
    const keyframes = `
      @keyframes ${animationId} {
        0% {
          opacity: 0;
          transform: translate(0, 0) rotate(${angle}deg) scale(0.5);
        }
        5% {
          opacity: ${brightness};
        }
        90% {
          opacity: ${brightness};
        }
        100% {
          opacity: 0;
          transform: translate(${-distance * 10}px, ${distance * 10}px) rotate(${angle}deg) scale(1);
        }
      }
    `;
    
    // Add the keyframes to a style element
    const styleElement = document.createElement('style');
    styleElement.innerHTML = keyframes;
    document.head.appendChild(styleElement);
    
    // Apply the animation to the star element
    const star = starRef.current;
    star.style.animation = `${animationId} ${speed}ms ease-out forwards`;
    
    // Size based on brightness (brighter stars are larger)
    const size = 4 + (brightness * 4); // 4-8px
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    
    // Brightness affects glow size too
    const glowSize = 6 + (brightness * 8); // 6-14px
    star.style.filter = `drop-shadow(0 0 ${glowSize}px rgba(255, 255, 255, ${brightness}))`;
    
    // Position at the clicked point
    star.style.top = `${startY}%`;
    star.style.right = `${100 - startX}%`;
    
    // Background color
    star.style.backgroundColor = `rgba(255, 255, 255, ${brightness})`;
    
    // Tail length based on brightness and distance
    const tailLength = 40 + (brightness * 30) + (distance * 0.2); // 40-100px
    const beforeElement = star.querySelector('::before') as HTMLElement;
    if (beforeElement) {
      beforeElement.style.width = `${tailLength}px`;
    }
    
    // Clean up styles when component unmounts
    return () => {
      document.head.removeChild(styleElement);
    };
  }, [startX, startY, distance, brightness, angle, speed]);

  return (
    <div className="shooting-star-container">
      <div ref={starRef} className="shooting-star">
        <div className="shooting-star-trail"></div>
      </div>
    </div>
  );
};

/**
 * Props for the StandaloneTrigger component
 */
interface StandaloneTriggerProps {
  /**
   * Volume level for shooting star sound (0.0 to 1.0)
   * Lower values for more subtle, ambient sound
   * @default 0.01
   */
  volume?: number;
}

// Standalone component that combines both trigger and animation
export const StandaloneTrigger: React.FC<StandaloneTriggerProps> = ({
  volume = 0.01
}) => {
  // Add useEffect to create and initialize audio context on component mount
  useEffect(() => {
    // Create an audio context
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Create and play a silent sound to initialize audio
    const silentOscillator = audioCtx.createOscillator();
    const silentGain = audioCtx.createGain();
    silentGain.gain.value = 0.001; // Virtually silent
    silentOscillator.connect(silentGain);
    silentGain.connect(audioCtx.destination);
    
    silentOscillator.start();
    silentOscillator.stop(audioCtx.currentTime + 0.001);
    
    console.log('StandaloneTrigger initialized with audio context state:', audioCtx.state);
    
    // Clean up
    return () => {
      audioCtx.close().catch(err => {
        console.error('Error closing audio context:', err);
      });
    };
  }, []);
  
  // Pass through the volume prop to the ShootingStarTrigger
  return <ShootingStarTrigger volume={volume} />;
};