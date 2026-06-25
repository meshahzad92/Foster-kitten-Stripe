/**
 * File: UFO.tsx
 * Path: src/features/home/components
 */

// src/features/home/components/UFO.tsx

import React, { useState, useRef, useEffect } from 'react';

// Component for the clickable zone that triggers the UFO
interface UfoTriggerProps {
  /**
   * Volume level for UFO sounds (0.0 to 1.0)
   * @default 0.01 - very subtle
   */
  volume?: number;
}

export const UfoTrigger: React.FC<UfoTriggerProps> = ({
  volume = 0.01 // Default to very subtle sound
}) => {
  const [showUfo, setShowUfo] = useState(false);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const volumeRef = useRef<number>(volume);
  const cleanupFunctionsRef = useRef<Array<() => void>>([]);

  // Update volume ref when prop changes
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Create or get audio context
  const getAudioContext = () => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        console.log('UFO AudioContext created successfully');
        
        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().catch(err => {
            console.error('Failed to resume UFO AudioContext:', err);
          });
        }
      } catch (error) {
        console.error('Failed to create UFO AudioContext:', error);
      }
    }
    return audioContextRef.current;
  };

  // Using the exact same pentatonic scale as the wind chimes
  // but transposed down by a perfect fifth (multiplied by 2/3)
  // This creates a natural harmonic relationship with the wind chimes
  const baseFrequencies = [
    329.63,  // E4
    392.00,  // G4
    440.00,  // A4
    493.88,  // B4
    587.33,  // D5
    659.25,  // E5
    783.99,  // G5
    880.00,  // A5
    987.77   // B5
  ];

  // Create the harmonizing frequencies by transposing down a perfect fifth
  const harmonizingFactor = 2/3; // Perfect fifth down (3:2 ratio in reverse)
  const ufoFrequencies = baseFrequencies.map(freq => freq * harmonizingFactor);

  // Function to play a single UFO chime sound with similar characteristics to wind chimes
  // but with a unique UFO timbre
  const playUfoChime = (frequency: number, volumeModifier: number = 1.0, decayModifier: number = 1.0) => {
    try {
      const audioContext = getAudioContext();
      if (!audioContext) {
        console.error('No audio context available for playUfoChime');
        return null;
      }
      
      // Verify audio context is in running state
      if (audioContext.state !== 'running') {
        console.warn('AudioContext not running, attempting to resume');
        audioContext.resume().catch(err => {
          console.error('Failed to resume AudioContext in playUfoChime:', err);
        });
      }
      
      // Create oscillators - similar to wind chimes but with different settings
      const mainOscillator = audioContext.createOscillator();
      const harmonicOscillator1 = audioContext.createOscillator();
      const harmonicOscillator2 = audioContext.createOscillator();
      
      // Create gain nodes
      const mainGain = audioContext.createGain();
      const harmonicGain1 = audioContext.createGain();
      const harmonicGain2 = audioContext.createGain();
      const masterGain = audioContext.createGain();
      
      // Create filters for UFO-specific timbre
      const resonanceFilter = audioContext.createBiquadFilter();
      resonanceFilter.type = 'bandpass';
      resonanceFilter.frequency.value = frequency * 1.5; // Higher than wind chimes for a more electronic feel
      resonanceFilter.Q.value = 8 + (Math.random() * 4); // Sharper resonance
      
      // Create a low-pass filter for a softer sound
      const lpFilter = audioContext.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.value = 2000 + (Math.random() * 1000);
      lpFilter.Q.value = 1;
      
      // Set oscillator types - using sine and triangle for a smoother, more UFO-like sound
      // (Wind chimes use more triangle and occasional square/sine)
      mainOscillator.type = 'sine';
      mainOscillator.frequency.value = frequency * (1 + (Math.random() * 0.001 - 0.0005));
      
      // More pronounced detuning for a spacey effect
      harmonicOscillator1.type = 'triangle';
      harmonicOscillator1.frequency.value = frequency * 2.02 * (1 + (Math.random() * 0.003 - 0.0015)); 
      
      harmonicOscillator2.type = 'sine';
      harmonicOscillator2.frequency.value = frequency * 3.01 * (1 + (Math.random() * 0.004 - 0.002));
      
      // Set initial gain levels
      mainGain.gain.value = 0;
      harmonicGain1.gain.value = 0;
      harmonicGain2.gain.value = 0;
      
      // Apply the current master volume setting with dynamic amplitude variation
      const currentVolume = volumeRef.current * volumeModifier;
      masterGain.gain.value = currentVolume;
      
      // Connect the oscillators to their gain nodes
      mainOscillator.connect(mainGain);
      harmonicOscillator1.connect(harmonicGain1);
      harmonicOscillator2.connect(harmonicGain2);
      
      // Connect through the filters for specific timbre
      mainGain.connect(resonanceFilter);
      harmonicGain1.connect(resonanceFilter);
      harmonicGain2.connect(resonanceFilter);
      
      resonanceFilter.connect(lpFilter);
      lpFilter.connect(masterGain);
      masterGain.connect(audioContext.destination);
      
      // Current time reference
      const now = audioContext.currentTime;
      
      // Slower attack for UFO vs wind chimes (more ethereal)
      const attackTime = 0.05 + (Math.random() * 0.1); // 50-150ms vs 5-15ms for chimes
      mainGain.gain.setValueAtTime(0, now);
      mainGain.gain.linearRampToValueAtTime(0.7, now + attackTime);
      
      // Slightly delayed attack for harmonics with different timing than chimes
      harmonicGain1.gain.setValueAtTime(0, now);
      harmonicGain1.gain.linearRampToValueAtTime(0.4, now + (attackTime * 1.5)); // Stronger harmonic content
      
      harmonicGain2.gain.setValueAtTime(0, now);
      harmonicGain2.gain.linearRampToValueAtTime(0.3, now + (attackTime * 2));
      
      // Use longer decay times than wind chimes for sustained UFO character
      // Still modulated by decayModifier for variety
      const baseDecayTime = 3.0 * decayModifier; // Longer than wind chimes
      const harmonic1DecayTime = 3.5 * decayModifier;
      const harmonic2DecayTime = 4.0 * decayModifier;
      
      // Natural decay curve for main tone (exponential sounds more natural)
      mainGain.gain.setValueAtTime(0.7, now + 0.2);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + baseDecayTime);
      
      // Longer decay for harmonics
      harmonicGain1.gain.setValueAtTime(0.4, now + 0.2);
      harmonicGain1.gain.exponentialRampToValueAtTime(0.001, now + harmonic1DecayTime);
      
      harmonicGain2.gain.setValueAtTime(0.3, now + 0.2);
      harmonicGain2.gain.exponentialRampToValueAtTime(0.001, now + harmonic2DecayTime);
      
      // Filter modulation for UFO effect - more pronounced than wind chimes
      const filterModulation = 0.7 + (Math.random() * 0.6); // More extreme range
      resonanceFilter.frequency.setValueAtTime(frequency * 1.5, now);
      resonanceFilter.frequency.exponentialRampToValueAtTime(
        frequency * filterModulation, 
        now + (baseDecayTime * 0.7)
      );
      
      // Second filter movement for extra character
      lpFilter.frequency.setValueAtTime(2000 + (Math.random() * 1000), now);
      lpFilter.frequency.exponentialRampToValueAtTime(
        1000 + (Math.random() * 500),
        now + (baseDecayTime * 0.5)
      );
      
      // Start the oscillators
      mainOscillator.start(now);
      harmonicOscillator1.start(now);
      harmonicOscillator2.start(now);
      
      // Stop the oscillators after the sound has faded out
      // Use the longest decay time plus a little buffer
      const stopTime = now + Math.max(baseDecayTime, harmonic1DecayTime, harmonic2DecayTime) + 0.5;
      mainOscillator.stop(stopTime);
      harmonicOscillator1.stop(stopTime);
      harmonicOscillator2.stop(stopTime);
      
      // Clean up
      const cleanup = () => {
        mainOscillator.disconnect();
        harmonicOscillator1.disconnect();
        harmonicOscillator2.disconnect();
        mainGain.disconnect();
        harmonicGain1.disconnect();
        harmonicGain2.disconnect();
        resonanceFilter.disconnect();
        lpFilter.disconnect();
        masterGain.disconnect();
      };
      
      // Add cleanup to onended event and also return it
      mainOscillator.onended = cleanup;
      return cleanup;
    } catch (error) {
      console.error('Error playing UFO chime:', error);
      return null;
    }
  };

  // Play a sequence of UFO chimes similar to wind chimes but with UFO character
  const playUfoChimeSequence = () => {
    const cleanupFunctions: Array<(() => void) | null> = [];
    
    // Choose 3-7 notes from the scale (slightly fewer than wind chimes max of 9)
    const noteCount = Math.floor(Math.random() * 5) + 3;
    const selectedIndices: number[] = [];
    
    // Select notes with preference for coherent melodic movement
    // (More structured than completely random wind chimes)
    let lastIndex = Math.floor(Math.random() * ufoFrequencies.length);
    selectedIndices.push(lastIndex);
    
    for (let i = 1; i < noteCount; i++) {
      // Prefer moving by steps (±1 or ±2 indices) from previous note
      const step = Math.floor(Math.random() * 5) - 2; // -2 to +2
      let newIndex = lastIndex + step;
      
      // Ensure we stay within bounds
      newIndex = Math.max(0, Math.min(newIndex, ufoFrequencies.length - 1));
      
      selectedIndices.push(newIndex);
      lastIndex = newIndex;
    }
    
    // Add humanization to the timing, but with a slower, more deliberate pace than wind chimes
    const getUfoHumanizedDelay = () => {
      // Random delay 400-800ms (slower than wind chimes' 250-750ms)
      return 400 + Math.random() * 400;
    };
    
    // Chance to play two notes simultaneously (like wind chimes)
    const chanceOfDoubleNote = 0.35; // Slightly higher than wind chimes
    
    // Play the sequence with humanized delays
    let cumulativeDelay = 0;
    
    const playNotes = (indices: number[], delay: number) => {
      setTimeout(() => {
        // Calculate volume modifier based on note position
        // Notes beyond the 5th will have decreasing volume (like wind chimes)
        indices.forEach((index, i) => {
          const positionInSequence = i + 1;
          const volumeModifier = positionInSequence > 3 
            ? 1 - ((positionInSequence - 3) * 0.15) // Decrease by 15% for each position beyond 3
            : 1;
          
          // Random decay modifier for varied sustain times (like wind chimes)
          // But with longer base values for UFO effect
          const decayModifier = 0.8 + (Math.random() * 0.8); // 0.8 to 1.6 (wider range)
          
          // Play the note with these modifiers
          const cleanup = playUfoChime(
            ufoFrequencies[index],
            volumeModifier,
            decayModifier
          );
          
          if (cleanup) cleanupFunctions.push(cleanup);
        });
      }, delay);
    };
    
    // Process the selected indices like wind chimes but with UFO timing
    for (let i = 0; i < selectedIndices.length; i++) {
      const playDouble = Math.random() < chanceOfDoubleNote && i < selectedIndices.length - 1;
      
      if (playDouble) {
        // Play two notes simultaneously
        const delay = getUfoHumanizedDelay();
        cumulativeDelay += delay;
        playNotes([selectedIndices[i], selectedIndices[i + 1]], cumulativeDelay);
        i++; // Skip the next note since we've used it
      } else {
        // Play a single note
        const delay = getUfoHumanizedDelay();
        cumulativeDelay += delay;
        playNotes([selectedIndices[i]], cumulativeDelay);
      }
    }
    
    return cleanupFunctions;
  };

  // Clean up any lingering timeouts when component unmounts
  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }
      
      // Clean up any active audio nodes
      cleanupFunctionsRef.current.forEach(cleanup => {
        if (typeof cleanup === 'function') cleanup();
      });
      
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(err => {
          console.error('Error closing UFO audio context:', err);
        });
      }
    };
  }, []);

  const handleClick = () => {
    // Prevent rapid repeated clicks
    if (clickTimeoutRef.current) return;
    
    // Resume audio context if needed
    const audioContext = getAudioContext();
    if (audioContext && audioContext.state !== 'running') {
      audioContext.resume().catch(err => {
        console.error('Failed to resume AudioContext on UFO click:', err);
      });
    }
    
    // Trigger UFO appearance
    setShowUfo(true);
    
    // Play the UFO sound that follows the wind chimes algorithm
    const cleanupFunctions = playUfoChimeSequence();
    cleanupFunctionsRef.current = cleanupFunctions.filter(
      (fn): fn is (() => void) => typeof fn === 'function'
    );
    
    // Automatically remove UFO after animation time
    animationTimeoutRef.current = setTimeout(() => {
      setShowUfo(false);
    }, 4000); // 4 seconds total animation time
    
    // Set a timeout to re-enable clicking
    clickTimeoutRef.current = setTimeout(() => {
      clickTimeoutRef.current = null;
    }, 5000); // Allow a new click after 5 seconds (longer to prevent sound overlap)
  };

  return (
    <>
      {/* Clickable area in the upper left corner */}
      <div 
        onClick={handleClick}
        style={{
          position: 'fixed',
          top: '0',
          left: '0',
          width: '50%',
          height: '50%',
          cursor: 'pointer',
          zIndex: 99,
        }}
        aria-label="Trigger UFO sighting"
      />
      
      {/* Render the UFO when triggered */}
      {showUfo && <Ufo />}
    </>
  );
};

// Add the styles to the document
const injectUfoStyles = () => {
  const styleId = 'ufo-styles';
  
  if (!document.getElementById(styleId)) {
    const styleElement = document.createElement('style');
    styleElement.id = styleId;
    styleElement.innerHTML = `
      .ufo-container {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 90;
        overflow: hidden;
      }

      @keyframes ufoAppear {
        0% { opacity: 0; transform: translate(20%, 30%) scale(0.3); }
        10% { opacity: 1; transform: translate(20%, 30%) scale(1); }
        20% { transform: translate(20%, 30%) scale(1.05); }
        30% { transform: translate(20%, 30%) scale(0.95); }
        40% { transform: translate(20%, 30%) scale(1); }
        70% { opacity: 1; transform: translate(20%, 30%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -100%) scale(0.2) rotate(45deg); }
      }

      @keyframes ufoLightPulse {
        0% { opacity: 0.3; }
        50% { opacity: 0.7; }
        100% { opacity: 0.3; }
      }

      @keyframes ufoHover {
        0% { transform: translateY(0px); }
        50% { transform: translateY(3px); }
        100% { transform: translateY(0px); }
      }
    `;
    document.head.appendChild(styleElement);
  }
};

// UFO animation component
const Ufo: React.FC = () => {
  // Inject the CSS on mount
  useEffect(() => {
    injectUfoStyles();
  }, []);

  return (
    <div className="ufo-container">
      <div 
        style={{
          position: 'absolute',
          left: '20%',
          top: '15%',
          width: '80px',
          height: '40px',
          animation: 'ufoAppear 4s forwards, ufoHover 0.8s ease-in-out infinite',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {/* UFO Body */}
        <div style={{
          width: '80px',
          height: '20px',
          backgroundColor: 'rgba(120, 120, 140, 0.9)',
          borderRadius: '50%',
          position: 'relative',
          boxShadow: '0 0 15px rgba(140, 180, 255, 0.6)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          overflow: 'visible'
        }}>
          {/* Cockpit Dome */}
          <div style={{
            width: '30px',
            height: '15px',
            backgroundColor: 'rgba(180, 220, 255, 0.8)',
            borderRadius: '15px 15px 0 0',
            position: 'absolute',
            top: '-13px',
            boxShadow: 'inset 0 0 10px rgba(255, 255, 255, 0.8)'
          }}></div>
        </div>

        {/* Light Beam */}
        <div style={{
          width: '40px',
          height: '20px',
          background: 'radial-gradient(ellipse at top, rgba(200, 240, 255, 0.7) 0%, transparent 70%)',
          position: 'absolute',
          top: '20px',
          animation: 'ufoLightPulse 1s infinite ease-in-out'
        }}></div>

        {/* UFO Lights */}
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            bottom: '0px',
            left: `${10 + i * 15}px`,
            width: '6px',
            height: '4px',
            backgroundColor: `rgba(${140 + i * 20}, ${220 - i * 20}, 255, ${0.6 + i * 0.05})`,
            borderRadius: '50%',
            animation: `ufoLightPulse ${0.8 + i * 0.2}s infinite ease-in-out ${i * 0.2}s`
          }}></div>
        ))}
      </div>
    </div>
  );
};

/**
 * Props for the StandaloneUfoTrigger component
 */
interface StandaloneUfoTriggerProps {
  /**
   * Volume level for UFO sounds (0.0 to 1.0)
   * Lower values for more subtle, ambient sound
   * @default 0.01
   */
  volume?: number;
}

// Standalone component that combines both trigger and animation
export const StandaloneUfoTrigger: React.FC<StandaloneUfoTriggerProps> = ({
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
    
    console.log('StandaloneUfoTrigger initialized with audio context state:', audioCtx.state);
    
    // Clean up
    return () => {
      audioCtx.close().catch(err => {
        console.error('Error closing audio context:', err);
      });
    };
  }, []);
  
  // Pass through the volume prop to the UfoTrigger
  return <UfoTrigger volume={volume} />;
};