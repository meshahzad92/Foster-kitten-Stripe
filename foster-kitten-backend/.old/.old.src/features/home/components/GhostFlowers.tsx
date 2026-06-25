/**
 * File: GhostFlowers.tsx
 * Path: src/features/home/components
 */

// src/features/home/components/GhostFlowers.tsx

import React, { useState, useRef, useEffect } from 'react';

// Component for the clickable zone that triggers ghost flowers
interface GhostFlowersTriggerProps {
  /**
   * Volume level for flower sound (0.0 to 1.0)
   * @default 0.01 - very subtle
   */
  volume?: number;Ghost
}

interface Flower {
  id: number;
  x: number;
  y: number;
  size: number;
  growthStage: number;
  growthSpeed: number;
  bloomTime: number;
  lifespan: number;
  petals: number;
  rotation: number;
  type: 'lily' | 'tulip' | 'dandelion' | 'orchid' | 'poppy';
  hue: number;
}

export const GhostFlowersTrigger: React.FC<GhostFlowersTriggerProps> = ({
  volume = 0.01 // Default to very subtle sound
}) => {
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const nextFlowerIdRef = useRef(1);
  const maxFlowersRef = useRef(12); // Maximum number of flowers that can exist at once
  const audioContextRef = useRef<AudioContext | null>(null);
  const volumeRef = useRef<number>(volume);
  const animationFrameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  // Update volume ref when prop changes
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Animation loop for growing and fading flowers
  useEffect(() => {
    const updateFlowers = (timestamp: number) => {
      // Calculate delta time in seconds
      const deltaTime = (timestamp - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = timestamp;
      
      // Skip first frame delta calculation
      if (deltaTime > 0.1) return requestAnimationFrame(updateFlowers);
      
      setFlowers(prevFlowers => {
        return prevFlowers.map(flower => {
          // Update growth based on time
          const newGrowthStage = Math.min(1, flower.growthStage + (deltaTime * flower.growthSpeed));
          
          // Calculate total elapsed time for this flower
          const elapsedTime = (newGrowthStage / flower.growthSpeed) + 
                             (newGrowthStage >= 1 ? (timestamp - flower.bloomTime) / 1000 : 0);
          
          // If flower has lived its lifespan, mark it for removal
          if (elapsedTime > flower.lifespan) {
            return { ...flower, growthStage: -1 }; // Mark for removal
          }
          
          // If flower just reached full bloom, record the bloom time
          const justBloomed = flower.growthStage < 1 && newGrowthStage >= 1;
          const bloomTime = justBloomed ? timestamp : flower.bloomTime;
          
          return {
            ...flower,
            growthStage: newGrowthStage,
            bloomTime
          };
        }).filter(flower => flower.growthStage >= 0); // Remove any marked flowers
      });
      
      animationFrameRef.current = requestAnimationFrame(updateFlowers);
    };
    
    // Start animation loop
    lastFrameTimeRef.current = performance.now();
    animationFrameRef.current = requestAnimationFrame(updateFlowers);
    
    // Clean up animation frame on unmount
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Create or get audio context
  const getAudioContext = () => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        console.log('GhostFlowers AudioContext created successfully');
        
        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().catch(err => {
            console.error('Failed to resume GhostFlowers AudioContext:', err);
          });
        }
      } catch (error) {
        console.error('Failed to create GhostFlowers AudioContext:', error);
      }
    }
    return audioContextRef.current;
  };

  // Clean up audio context when component unmounts
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(err => {
          console.error('Error closing GhostFlowers audio context:', err);
        });
      }
    };
  }, []);

  // Play a gentle sound for flower growth
  const playFlowerSound = (type: Flower['type'], size: number) => {
    try {
      const audioContext = getAudioContext();
      if (!audioContext) {
        console.error('No audio context available for flower sound');
        return;
      }
      
      // Verify audio context is in running state
      if (audioContext.state !== 'running') {
        console.warn('AudioContext not running, attempting to resume');
        audioContext.resume().catch(err => {
          console.error('Failed to resume AudioContext in flower sound:', err);
        });
      }
      
      // Create oscillators
      const mainOscillator = audioContext.createOscillator();
      const modulatorOscillator = audioContext.createOscillator();
      
      // Create gain nodes
      const mainGain = audioContext.createGain();
      const modulationGain = audioContext.createGain();
      const masterGain = audioContext.createGain();
      
      // Create filter
      const filter = audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      
      // Frequency mapping for different flower types
      const baseFrequencies: Record<Flower['type'], number> = {
        lily: 440.0,      // A4
        tulip: 349.23,    // F4
        dandelion: 523.25, // C5
        orchid: 392.00,    // G4
        poppy: 466.16     // A#4/Bb4
      };
      
      // Scale frequency slightly based on flower size
      const frequency = baseFrequencies[type] * (0.9 + (size * 0.2));
      
      // Configure oscillator
      mainOscillator.type = 'sine';
      mainOscillator.frequency.value = frequency;
      
      // Configure modulator for subtle vibrato
      modulatorOscillator.type = 'sine';
      modulatorOscillator.frequency.value = 6 + (Math.random() * 2); // 6-8Hz vibrato
      
      // Set filter for bell-like quality
      filter.frequency.value = frequency * 2;
      filter.Q.value = 2;
      
      // Set gain levels
      mainGain.gain.value = 0;
      modulationGain.gain.value = frequency * 0.005; // Subtle vibrato
      
      // Master volume - very quiet
      masterGain.gain.value = volumeRef.current * (0.3 + (size * 0.3));
      
      // Connect the audio path
      modulatorOscillator.connect(modulationGain);
      modulationGain.connect(mainOscillator.frequency);
      
      mainOscillator.connect(mainGain);
      mainGain.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(audioContext.destination);
      
      // Current time reference
      const now = audioContext.currentTime;
      
      // Very slow attack for ethereal quality
      const attackTime = 0.5 + (Math.random() * 0.5); // 0.5-1.0s
      mainGain.gain.setValueAtTime(0, now);
      mainGain.gain.linearRampToValueAtTime(0.8, now + attackTime);
      
      // Sustain and release
      const duration = 2.0 + (Math.random() * 2.0); // 2-4s
      mainGain.gain.setValueAtTime(0.8, now + attackTime + 0.2);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      
      // Subtle pitch bend up then down
      mainOscillator.frequency.setValueAtTime(frequency * 0.99, now);
      mainOscillator.frequency.linearRampToValueAtTime(frequency * 1.01, now + (duration * 0.5));
      mainOscillator.frequency.linearRampToValueAtTime(frequency * 0.98, now + duration);
      
      // Filter sweep
      filter.frequency.setValueAtTime(frequency * 1.5, now);
      filter.frequency.exponentialRampToValueAtTime(frequency * 2.5, now + (duration * 0.3));
      filter.frequency.exponentialRampToValueAtTime(frequency, now + duration);
      
      // Start oscillators
      mainOscillator.start(now);
      modulatorOscillator.start(now);
      
      // Stop after the sound has completed
      const stopTime = now + duration + 0.1;
      mainOscillator.stop(stopTime);
      modulatorOscillator.stop(stopTime);
      
      // Clean up
      mainOscillator.onended = () => {
        mainOscillator.disconnect();
        modulatorOscillator.disconnect();
        mainGain.disconnect();
        modulationGain.disconnect();
        filter.disconnect();
        masterGain.disconnect();
      };
    } catch (error) {
      console.error('Error playing flower sound:', error);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Prune any excess flowers if we've reached the maximum
    if (flowers.length >= maxFlowersRef.current) {
      // Remove the oldest flower
      setFlowers(prev => {
        const newFlowers = [...prev];
        newFlowers.shift(); // Remove oldest flower
        return newFlowers;
      });
    }
    
    // Get click position relative to the viewport
    const x = e.clientX;
    const y = e.clientY;
    
    // Random properties for this flower
    const size = Math.random() * 0.5 + 0.5; // 0.5-1.0 scale factor
    const growthSpeed = 0.2 + (Math.random() * 0.3); // Growth units per second
    const lifespan = 15 + (Math.random() * 15); // 15-30 seconds total lifespan
    const petals = Math.floor(Math.random() * 3) + 5; // 5-7 petals
    const rotation = Math.random() * 45 - 22.5; // -22.5 to +22.5 degrees rotation
    
    // Random flower type
    const flowerTypes: Flower['type'][] = ['lily', 'tulip', 'dandelion', 'orchid', 'poppy'];
    const type = flowerTypes[Math.floor(Math.random() * flowerTypes.length)];
    
    // Random hue within a pastel range
    const hue = Math.random() * 60 + (type === 'lily' ? 0 :
                                     type === 'tulip' ? 300 :
                                     type === 'dandelion' ? 60 :
                                     type === 'orchid' ? 260 :
                                     330); // Hue based on flower type
    
    // Create new flower
    const newFlower: Flower = {
      id: nextFlowerIdRef.current++,
      x,
      y,
      size,
      growthStage: 0, // 0 to 1, representing growth progress
      growthSpeed,
      bloomTime: 0, // Will be set when growth stage reaches 1
      lifespan,
      petals,
      rotation,
      type,
      hue
    };
    
    // Add the new flower
    setFlowers(prev => [...prev, newFlower]);
    
    // Play the flower sound
    playFlowerSound(type, size);
    
    // Create an audio context to initialize audio system if needed
    getAudioContext();
  };

  return (
    <>
      {/* Clickable area covering the lower right portion of the screen */}
      <div 
        onClick={handleClick}
        style={{
          position: 'fixed',
          bottom: '60px', // Above the bottom header
          right: '0',
          width: '50%',
          height: '50%',
          cursor: 'pointer',
          zIndex: 10,
        }}
        aria-label="Grow ghost flowers"
      />
      
      {/* Render each active flower */}
      {flowers.map(flower => (
        <GhostFlower 
          key={flower.id}
          x={flower.x}
          y={flower.y}
          size={flower.size}
          growthStage={flower.growthStage}
          petals={flower.petals}
          rotation={flower.rotation}
          type={flower.type}
          hue={flower.hue}
        />
      ))}
    </>
  );
};

// Flower component to render an individual ghost flower
interface GhostFlowerProps {
  x: number;
  y: number;
  size: number;
  growthStage: number; // 0-1
  petals: number;
  rotation: number;
  type: 'lily' | 'tulip' | 'dandelion' | 'orchid' | 'poppy';
  hue: number;
}

const GhostFlower: React.FC<GhostFlowerProps> = ({
  x,
  y,
  size,
  growthStage,
  petals,
  rotation,
  type,
  hue
}) => {
  // Calculate actual display size based on growth stage and base size
  const displaySize = 30 * size * Math.pow(growthStage, 0.7); // Non-linear growth
  
  // Calculate opacity based on growth stage - fade in during growth, stay visible, then fade out
  const opacityBase = growthStage < 0.8 ? growthStage / 0.8 : // Fade in to 1.0 during growth
                      growthStage < 0.95 ? 1 : // Stay visible 
                      (1 - ((growthStage - 0.95) / 0.05)); // Fade out at the end
  
  // Limit opacity to be very translucent (ghostly)
  const opacity = opacityBase * 0.6; // Max opacity of 0.6
  
  // Generate random petal angles based on number of petals
  const petalAngles = Array.from({ length: petals }, (_, i) => (i / petals) * 360);
  
  // Different flower shapes based on type
  const renderFlower = () => {
    switch (type) {
      case 'lily':
        return (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {/* Stem */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              width: `${Math.max(1, displaySize / 10)}px`,
              height: `${displaySize * 1.5}px`,
              backgroundColor: `hsla(${hue - 60}, 70%, 75%, ${opacity * 0.9})`,
              transform: 'translateX(-50%)',
              borderRadius: '2px',
              zIndex: 1
            }} />
            
            {/* Petals */}
            {petalAngles.map((angle, i) => (
              <div 
                key={i}
                style={{
                  position: 'absolute',
                  top: '35%',
                  left: '50%',
                  width: `${displaySize * 0.6}px`,
                  height: `${displaySize * 1.2}px`,
                  backgroundColor: `hsla(${hue}, 80%, 85%, ${opacity})`,
                  borderRadius: '50% 50% 0 0',
                  transform: `translate(-50%, -50%) rotate(${angle + rotation}deg)`,
                  transformOrigin: 'center bottom',
                  zIndex: 2
                }}
              />
            ))}
            
            {/* Center */}
            <div style={{
              position: 'absolute',
              top: '35%',
              left: '50%',
              width: `${displaySize * 0.3}px`,
              height: `${displaySize * 0.3}px`,
              backgroundColor: `hsla(${hue + 10}, 70%, 75%, ${opacity})`,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 3
            }} />
          </div>
        );
        
      case 'tulip':
        return (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {/* Stem */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              width: `${Math.max(1, displaySize / 10)}px`,
              height: `${displaySize * 1.3}px`,
              backgroundColor: `hsla(${hue - 120}, 60%, 75%, ${opacity * 0.9})`,
              transform: 'translateX(-50%)',
              borderRadius: '2px',
              zIndex: 1
            }} />
            
            {/* Tulip cup shape */}
            <div style={{
              position: 'absolute',
              top: '30%',
              left: '50%',
              width: `${displaySize * 0.8}px`,
              height: `${displaySize * 1.1}px`,
              backgroundColor: `hsla(${hue}, 75%, 80%, ${opacity})`,
              borderRadius: '0 0 40% 40%',
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              overflow: 'hidden',
              zIndex: 2
            }}>
              {/* Inner details */}
              <div style={{
                position: 'absolute',
                bottom: '10%',
                left: '50%',
                width: '60%',
                height: '30%',
                backgroundColor: `hsla(${hue + 20}, 65%, 70%, ${opacity * 0.7})`,
                borderRadius: '50% 50% 0 0',
                transform: 'translateX(-50%)'
              }} />
            </div>
          </div>
        );
        
      case 'dandelion':
        return (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {/* Stem */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              width: `${Math.max(1, displaySize / 12)}px`,
              height: `${displaySize * 1.8}px`,
              backgroundColor: `hsla(${hue - 60}, 60%, 75%, ${opacity * 0.8})`,
              transform: 'translateX(-50%)',
              borderRadius: '2px',
              zIndex: 1
            }} />
            
            {/* Fluffy seed head */}
            <div style={{
              position: 'absolute',
              top: '20%',
              left: '50%',
              width: `${displaySize * 0.9}px`,
              height: `${displaySize * 0.9}px`,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 2
            }}>
              {/* Generate many small 'seeds' */}
              {Array.from({ length: 24 }, (_, i) => {
                const seedAngle = (i / 24) * 360;
                const distance = displaySize * 0.4 * Math.random();
                return (
                  <div 
                    key={i}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: `${displaySize * 0.08}px`,
                      height: `${displaySize * 0.08}px`,
                      backgroundColor: `hsla(${hue - 10}, 20%, 95%, ${opacity})`,
                      borderRadius: '50%',
                      transform: `translate(-50%, -50%) rotate(${seedAngle}deg) translateY(-${distance}px)`,
                      boxShadow: `0 0 ${displaySize * 0.04}px hsla(${hue - 10}, 20%, 95%, ${opacity * 0.7})`
                    }}
                  />
                );
              })}
              
              {/* Center */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: `${displaySize * 0.2}px`,
                height: `${displaySize * 0.2}px`,
                backgroundColor: `hsla(${hue}, 70%, 80%, ${opacity})`,
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)'
              }} />
            </div>
          </div>
        );
        
      case 'orchid':
        return (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {/* Stem */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              width: `${Math.max(1, displaySize / 10)}px`,
              height: `${displaySize * 1.6}px`,
              backgroundColor: `hsla(${hue - 100}, 50%, 75%, ${opacity * 0.8})`,
              transform: 'translateX(-50%)',
              borderRadius: '2px',
              zIndex: 1
            }} />
            
            {/* Main petal */}
            <div style={{
              position: 'absolute',
              top: '25%',
              left: '50%',
              width: `${displaySize * 0.7}px`,
              height: `${displaySize * 0.9}px`,
              backgroundColor: `hsla(${hue}, 70%, 85%, ${opacity})`,
              borderRadius: '50% 50% 40% 40%',
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              zIndex: 2
            }} />
            
            {/* Side petals */}
            <div style={{
              position: 'absolute',
              top: '25%',
              left: '50%',
              width: `${displaySize * 0.5}px`,
              height: `${displaySize * 0.7}px`,
              backgroundColor: `hsla(${hue + 10}, 75%, 80%, ${opacity * 0.9})`,
              borderRadius: '50% 20% 50% 20%',
              transform: `translate(-50%, -50%) rotate(${rotation - 30}deg)`,
              zIndex: 3
            }} />
            <div style={{
              position: 'absolute',
              top: '25%',
              left: '50%',
              width: `${displaySize * 0.5}px`,
              height: `${displaySize * 0.7}px`,
              backgroundColor: `hsla(${hue + 10}, 75%, 80%, ${opacity * 0.9})`,
              borderRadius: '20% 50% 20% 50%',
              transform: `translate(-50%, -50%) rotate(${rotation + 30}deg)`,
              zIndex: 3
            }} />
            
            {/* Center */}
            <div style={{
              position: 'absolute',
              top: '25%',
              left: '50%',
              width: `${displaySize * 0.25}px`,
              height: `${displaySize * 0.25}px`,
              backgroundColor: `hsla(${hue - 40}, 60%, 70%, ${opacity})`,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 4
            }} />
          </div>
        );
        
      case 'poppy':
        return (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {/* Stem */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              width: `${Math.max(1, displaySize / 10)}px`,
              height: `${displaySize * 1.7}px`,
              backgroundColor: `hsla(${hue - 180}, 50%, 70%, ${opacity * 0.8})`,
              transform: 'translateX(-50%)',
              borderRadius: '2px',
              zIndex: 1
            }} />
            
            {/* Petals */}
            {petalAngles.map((angle, i) => (
              <div 
                key={i}
                style={{
                  position: 'absolute',
                  top: '25%',
                  left: '50%',
                  width: `${displaySize * 0.6}px`,
                  height: `${displaySize * 0.7}px`,
                  backgroundColor: `hsla(${hue}, 85%, 80%, ${opacity})`,
                  borderRadius: '40% 40% 40% 40%',
                  transform: `translate(-50%, -50%) rotate(${angle + rotation}deg)`,
                  transformOrigin: 'center center',
                  zIndex: 2
                }}
              />
            ))}
            
            {/* Dark center */}
            <div style={{
              position: 'absolute',
              top: '25%',
              left: '50%',
              width: `${displaySize * 0.35}px`,
              height: `${displaySize * 0.35}px`,
              backgroundColor: `hsla(${hue - 10}, 80%, 35%, ${opacity})`,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 3
            }} />
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        pointerEvents: 'none',
        zIndex: 30
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: `${x}px`,
          top: `${y}px`,
          width: `${displaySize}px`,
          height: `${displaySize}px`,
          transform: 'translate(-50%, -100%)', // Center horizontally, position at bottom
          transition: 'opacity 0.5s ease',
          filter: `blur(0.5px) drop-shadow(0 0 4px hsla(${hue}, 70%, 90%, ${opacity * 0.5}))`
        }}
      >
        {renderFlower()}
      </div>
    </div>
  );
};

/**
 * Props for the StandaloneGhostFlowers component
 */
interface StandaloneGhostFlowersProps {
  /**
   * Volume level for ghost flower sounds (0.0 to 1.0)
   * Lower values for more subtle, ambient sound
   * @default 0.01
   */
  volume?: number;
}

// Standalone component for easy integration
export const StandaloneGhostFlowers: React.FC<StandaloneGhostFlowersProps> = ({
  volume = 0.01
}) => {
  // Add useEffect to initialize audio context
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
    
    console.log('StandaloneGhostFlowers initialized with audio context state:', audioCtx.state);
    
    // Clean up
    return () => {
      audioCtx.close().catch(err => {
        console.error('Error closing audio context:', err);
      });
    };
  }, []);
  
  // Pass through the volume prop
  return <GhostFlowersTrigger volume={volume} Ghost={undefined} />;
};