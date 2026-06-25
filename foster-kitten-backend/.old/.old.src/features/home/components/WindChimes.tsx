/**
 * File: WindChimes.tsx
 * Path: src/features/home/components
 */

// src/features/home/components/WindChimes.tsx

import React, { useState, useRef, useEffect } from 'react';

// Component for the clickable zone that triggers wind chimes sounds
interface WindChimesTriggerProps {
  /**
   * Master volume control for the wind chimes (0.0 to 1.0)
   * Lower values for more subtle sound
   * @default 0.01
   */
  volume?: number;
}

export const WindChimesTrigger: React.FC<WindChimesTriggerProps> = ({
  volume = 0.01 // Default to an extremely subtle, quiet sound
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const [activeNotes, setActiveNotes] = useState<number[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const masterVolumeRef = useRef<number>(volume);
  
  // Clean up any lingering resources when component unmounts
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutsRef.current.forEach(timeout => {
        clearTimeout(timeout);
      });
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Effect to update volume when prop changes
  useEffect(() => {
    masterVolumeRef.current = volume;
    console.log('Wind chimes volume set to:', volume);
  }, [volume]);

  // Create audio context lazily on first interaction
  const getAudioContext = () => {
    if (!audioContextRef.current) {
      try {
        // Create new AudioContext (Safari requires webkit prefix)
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Log when successfully created
        console.log('AudioContext created successfully');
        
        // Safari and Chrome require user gesture to start audio context
        if (audioContextRef.current.state === 'suspended') {
          console.log('AudioContext is suspended, attempting to resume');
          audioContextRef.current.resume().then(() => {
            console.log('AudioContext resumed successfully');
          }).catch(err => {
            console.error('Failed to resume AudioContext:', err);
          });
        }
      } catch (error) {
        console.error('Failed to create AudioContext:', error);
      }
    } else {
      // If context exists but is suspended, try to resume it
      if (audioContextRef.current.state === 'suspended') {
        console.log('Existing AudioContext is suspended, attempting to resume');
        audioContextRef.current.resume().catch(err => {
          console.error('Failed to resume existing AudioContext:', err);
        });
      }
    }
    return audioContextRef.current;
  };

  // Pentatonic scale frequencies - more harmonious for wind chimes
  const chimeFrequencies = [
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

  // Function to play a single chime sound with dynamic characteristics
  const playChime = (frequency: number, volumeModifier: number = 1.0, decayModifier: number = 1.0) => {
    try {
      const audioContext = getAudioContext();
      if (!audioContext) {
        console.error('No audio context available for playChime');
        return;
      }
      
      // Verify audio context is in running state
      if (audioContext.state !== 'running') {
        console.warn('AudioContext not running, attempting to resume');
        audioContext.resume().catch(err => {
          console.error('Failed to resume AudioContext in playChime:', err);
        });
      }
      
      // Create multiple oscillators for a richer sound
      const mainOscillator = audioContext.createOscillator();
      const harmonicOscillator1 = audioContext.createOscillator();
      const harmonicOscillator2 = audioContext.createOscillator();
      
      // Create gain nodes
      const mainGain = audioContext.createGain();
      const harmonicGain1 = audioContext.createGain();
      const harmonicGain2 = audioContext.createGain();
      const masterGain = audioContext.createGain();
      
      // Create a biquad filter for metallic resonance
      const resonanceFilter = audioContext.createBiquadFilter();
      resonanceFilter.type = 'bandpass';
      resonanceFilter.frequency.value = frequency * 1.2;
      resonanceFilter.Q.value = 10 + (Math.random() * 5); // Variable Q for more organic resonance
      
      // Set oscillator properties with slight random variations
      const oscTypes: OscillatorType[] = ['triangle', 'sine', 'square'];
      const typeIndex = Math.floor(Math.random() * 10);
      // Triangle most of the time, occasional sine or square for variation
      mainOscillator.type = typeIndex < 7 ? 'triangle' : oscTypes[typeIndex - 7]; 
      mainOscillator.frequency.value = frequency * (1 + (Math.random() * 0.001 - 0.0005)); // Tiny detuning
      
      // Add slight detuning for harmonics to create beating
      harmonicOscillator1.type = 'sine';
      harmonicOscillator1.frequency.value = frequency * 2.01 * (1 + (Math.random() * 0.002 - 0.001)); 
      
      harmonicOscillator2.type = 'sine';
      harmonicOscillator2.frequency.value = frequency * 3.005 * (1 + (Math.random() * 0.003 - 0.0015));
      
      // Set initial gain levels
      mainGain.gain.value = 0;
      harmonicGain1.gain.value = 0;
      harmonicGain2.gain.value = 0;
      
      // Apply the current master volume setting with dynamic amplitude variation
      const currentVolume = masterVolumeRef.current * volumeModifier;
      masterGain.gain.value = currentVolume;
      
      // Connect the oscillators to their gain nodes
      mainOscillator.connect(mainGain);
      harmonicOscillator1.connect(harmonicGain1);
      harmonicOscillator2.connect(harmonicGain2);
      
      // Connect the gain nodes to the resonance filter
      mainGain.connect(resonanceFilter);
      harmonicGain1.connect(resonanceFilter);
      harmonicGain2.connect(resonanceFilter);
      
      // Connect the filter to the master gain and then to output
      resonanceFilter.connect(masterGain);
      masterGain.connect(audioContext.destination);
      
      // Current time reference
      const now = audioContext.currentTime;
      
      // Dynamic attack times with small variations
      const attackTime = 0.005 + (Math.random() * 0.01);
      mainGain.gain.setValueAtTime(0, now);
      mainGain.gain.linearRampToValueAtTime(0.7, now + attackTime);
      
      // Slightly delayed attack for harmonics to simulate the natural resonance
      harmonicGain1.gain.setValueAtTime(0, now);
      harmonicGain1.gain.linearRampToValueAtTime(0.3, now + (attackTime * 2));
      
      harmonicGain2.gain.setValueAtTime(0, now);
      harmonicGain2.gain.linearRampToValueAtTime(0.2, now + (attackTime * 3));
      
      // Dynamic decay times based on decayModifier
      // Some notes decay more slowly than others
      const baseDecayTime = 2.5 * decayModifier;
      const harmonic1DecayTime = 3.0 * decayModifier;
      const harmonic2DecayTime = 3.5 * decayModifier;
      
      // Natural decay curve for main tone (exponential sounds more natural)
      mainGain.gain.setValueAtTime(0.7, now + 0.1);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + baseDecayTime);
      
      // Longer decay for harmonics
      harmonicGain1.gain.setValueAtTime(0.3, now + 0.1);
      harmonicGain1.gain.exponentialRampToValueAtTime(0.001, now + harmonic1DecayTime);
      
      harmonicGain2.gain.setValueAtTime(0.2, now + 0.1);
      harmonicGain2.gain.exponentialRampToValueAtTime(0.001, now + harmonic2DecayTime);
      
      // Add some variance to the filter frequency over time for movement
      const filterModulation = 0.8 + (Math.random() * 0.4); // 0.8 to 1.2
      resonanceFilter.frequency.setValueAtTime(frequency * 1.2, now);
      resonanceFilter.frequency.exponentialRampToValueAtTime(
        frequency * filterModulation, 
        now + (baseDecayTime * 0.8)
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
      mainOscillator.onended = () => {
        mainOscillator.disconnect();
        harmonicOscillator1.disconnect();
        harmonicOscillator2.disconnect();
        mainGain.disconnect();
        harmonicGain1.disconnect();
        harmonicGain2.disconnect();
        resonanceFilter.disconnect();
        masterGain.disconnect();
      };
      
      // Return the stop time for synchronization purposes
      return stopTime;
    } catch (error) {
      console.error('Error playing chime:', error);
      return null;
    }
  };
  
  // Play a sequence of chimes with natural timing and dynamic variations
  const playChimeSequence = () => {
    if (isPlaying) return;
    
    setIsPlaying(true);
    setActiveNotes([]);
    
    // Choose 1-9 random notes from the scale
    // More dynamic range in the number of notes
    const noteCount = Math.floor(Math.random() * 9) + 1;
    const selectedIndices: number[] = [];
    
    for (let i = 0; i < noteCount; i++) {
      const randomIndex = Math.floor(Math.random() * chimeFrequencies.length);
      selectedIndices.push(randomIndex);
    }
    
    // Add some humanization to the timing
    const getHumanizedDelay = () => {
      // Random delay between 250-750ms for more natural timing
      return 250 + Math.random() * 500;
    };
    
    // Chance to play two notes simultaneously
    const chanceOfDoubleNote = 0.3; // 30% chance
    
    // Play the sequence with humanized delays
    let cumulativeDelay = 0;
    
    const playNotesWithDelay = (indices: number[], delay: number) => {
      const timeoutId = setTimeout(() => {
        // Update active notes for visual feedback
        setActiveNotes(indices);
        
        // Calculate volume modifier based on note position
        // Notes beyond the 5th will have decreasing volume
        indices.forEach((index, i) => {
          const positionInSequence = i + 1;
          const volumeModifier = positionInSequence > 5 
            ? 1 - ((positionInSequence - 5) * 0.15) // Decrease by 15% for each position beyond 5
            : 1;
          
          // Random decay modifier for varied sustain times
          const decayModifier = 0.7 + (Math.random() * 0.6); // 0.7 to 1.3
          
          // Play the note with these modifiers
          playChime(chimeFrequencies[index], volumeModifier, decayModifier);
        });
        
        // Clear the active notes visual feedback after a short delay
        const clearTimeout = setTimeout(() => {
          setActiveNotes([]);
        }, 600);
        timeoutsRef.current.push(clearTimeout);
        
      }, delay);
      
      timeoutsRef.current.push(timeoutId);
      return delay;
    };
    
    // Process the selected indices
    for (let i = 0; i < selectedIndices.length; i++) {
      const playDouble = Math.random() < chanceOfDoubleNote && i < selectedIndices.length - 1;
      
      if (playDouble) {
        // Play two notes simultaneously
        const delay = getHumanizedDelay();
        cumulativeDelay += delay;
        playNotesWithDelay([selectedIndices[i], selectedIndices[i + 1]], cumulativeDelay);
        i++; // Skip the next note since we've used it
      } else {
        // Play a single note
        const delay = getHumanizedDelay();
        cumulativeDelay += delay;
        playNotesWithDelay([selectedIndices[i]], cumulativeDelay);
      }
      
      // Mark sequence as complete after the last note
      if (i >= selectedIndices.length - 1) {
        const finalTimeout = setTimeout(() => {
          setIsPlaying(false);
        }, cumulativeDelay + 600);
        timeoutsRef.current.push(finalTimeout);
      }
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    // Ensure audio context is created/resumed with user gesture
    const audioContext = getAudioContext();
    if (!audioContext) {
      console.error('Could not get audio context');
      return;
    }
    
    // Force resume the audio context (needed for some browsers)
    if (audioContext.state !== 'running') {
      console.log('Resuming AudioContext on user click');
      audioContext.resume().catch(err => {
        console.error('Failed to resume AudioContext on click:', err);
      });
    }
    
    // Get the click position within the element
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    
    // Use position to select a note from the scale (just for visual feedback)
    const positionIndex = Math.floor((x / rect.width) * chimeFrequencies.length);
    const clampedIndex = Math.min(Math.max(positionIndex, 0), chimeFrequencies.length - 1);
    
    setActiveNote(clampedIndex);
    setActiveNotes([clampedIndex]);
    console.log('Playing chime at frequency:', chimeFrequencies[clampedIndex]);
    
    // Play the selected note with random modifiers
    const volumeModifier = 1.0;
    const decayModifier = 0.7 + (Math.random() * 0.6); // 0.7 to 1.3
    playChime(chimeFrequencies[clampedIndex], volumeModifier, decayModifier);
    
    // Clear active note after a short delay
    setTimeout(() => {
      setActiveNote(null);
      setActiveNotes([]);
    }, 600);
    
    // Then play a random sequence
    setTimeout(() => {
      playChimeSequence();
    }, 300);
  };

  return (
    <>
      {/* Clickable area in the lower left portion */}
      <div 
        onClick={handleClick}
        style={{
          position: 'fixed',
          bottom: '80px', // Position above the BaseHeader
          left: '0',
          width: '40%',
          height: '30%',
          cursor: 'pointer',
          zIndex: 15
        }}
        aria-label="Play wind chimes"
      />
      
      {/* Visual feedback when chimes are playing */}
      {activeNotes.map((noteIndex, i) => (
        <WindChimeVisual 
          key={`chime-${noteIndex}-${i}`}
          noteIndex={noteIndex} 
          totalNotes={chimeFrequencies.length}
          offsetX={i * 5}
        />
      ))}
    </>
  );
};

// Enhanced visual feedback component for wind chimes
interface WindChimeVisualProps {
  noteIndex: number;
  totalNotes: number;
  offsetX?: number;
}

const WindChimeVisual: React.FC<WindChimeVisualProps> = ({ 
  noteIndex, 
  totalNotes,
  offsetX = 0
}) => {
  // Calculate position based on note index
  const left = 5 + ((noteIndex / totalNotes) * 30) + (offsetX * 0.5);
  
  // Calculate the color based on the note (creating a gradient effect)
  const hue = (noteIndex / totalNotes) * 60 + 180; // Blue to purple range
  
  // Create multiple chime rods for a more interesting visual
  const rods = Array.from({ length: 3 }, (_, i) => {
    const height = 50 + (i * 10) + (Math.random() * 10);
    const width = 2 + (Math.random() * 1.5);
    const offset = (i - 1) * 5;
    const animationDelay = i * 0.05;
    
    return (
      <div 
        key={i}
        style={{
          position: 'absolute',
          left: `${offset}px`,
          bottom: 0,
          width: `${width}px`,
          height: `${height}px`,
          backgroundColor: `hsla(${hue}, 80%, ${65 + i * 5}%, 0.8)`,
          boxShadow: `0 0 8px 1px hsla(${hue}, 80%, 70%, 0.5)`,
          borderRadius: '2px',
          transformOrigin: 'bottom center',
          animation: `chimeRod${i} 1.2s ease-out forwards`,
          animationDelay: `${animationDelay}s`
        }}
      />
    );
  });
  
  return (
    <div 
      style={{
        position: 'fixed',
        left: `${left}%`,
        bottom: '35%',
        width: '12px',
        height: '60px',
        transform: 'translateX(-50%)',
        zIndex: 20
      }}
    >
      {rods}
      
      {/* Add a small "striker" element */}
      <div 
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '-10px',
          width: '6px',
          height: '6px',
          backgroundColor: `hsla(${hue - 30}, 70%, 50%, 0.9)`,
          borderRadius: '50%',
          transform: 'translateX(-50%)',
          boxShadow: `0 0 4px hsla(${hue - 30}, 70%, 50%, 0.7)`,
          animation: 'chimeStriker 1s ease-out forwards'
        }}
      />
      
      <style>
        {`
          @keyframes chimeRod0 {
            0% { transform: rotate(0deg); }
            20% { transform: rotate(3deg); }
            40% { transform: rotate(-2deg); }
            60% { transform: rotate(1.5deg); }
            80% { transform: rotate(-1deg); }
            100% { transform: rotate(0deg); }
          }
          
          @keyframes chimeRod1 {
            0% { transform: rotate(0deg); }
            20% { transform: rotate(-2.5deg); }
            40% { transform: rotate(2deg); }
            60% { transform: rotate(-1.5deg); }
            80% { transform: rotate(0.8deg); }
            100% { transform: rotate(0deg); }
          }
          
          @keyframes chimeRod2 {
            0% { transform: rotate(0deg); }
            20% { transform: rotate(2deg); }
            40% { transform: rotate(-1.8deg); }
            60% { transform: rotate(1.2deg); }
            80% { transform: rotate(-0.7deg); }
            100% { transform: rotate(0deg); }
          }
          
          @keyframes chimeStriker {
            0% { transform: translateX(-50%) translateY(0); opacity: 0.9; }
            20% { transform: translateX(-50%) translateY(-15px); opacity: 0.8; }
            100% { transform: translateX(-50%) translateY(5px); opacity: 0; }
          }
        `}
      </style>
    </div>
  );
};

/**
 * Props for the StandaloneWindChimes component
 */
interface StandaloneWindChimesProps {
  /**
   * Master volume control for the wind chimes (0.0 to 1.0)
   * Lower values for more subtle, ambient sound
   * @default 0.01
   */
  volume?: number;
}

// Standalone component that can be added to any page
export const StandaloneWindChimes: React.FC<StandaloneWindChimesProps> = ({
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
    
    console.log('StandaloneWindChimes initialized with audio context state:', audioCtx.state);
    
    // Clean up
    return () => {
      audioCtx.close().catch(err => {
        console.error('Error closing audio context:', err);
      });
    };
  }, []);
  
  // Pass through the volume prop to the WindChimesTrigger
  return <WindChimesTrigger volume={volume} />;
};