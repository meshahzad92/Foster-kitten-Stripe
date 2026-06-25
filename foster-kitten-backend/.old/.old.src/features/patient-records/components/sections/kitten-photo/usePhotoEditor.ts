/**
 * File: usePhotoEditor.ts
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/usePhotoEditor.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { getAuth } from 'firebase/auth';
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { PhotoAdjustments } from '@/domain/patient/photo';

//------------------------------------------------------------------------------
// TYPE DEFINITIONS
//------------------------------------------------------------------------------

// Define a proper discriminated union with object literals
type OperationState = 
  | { type: 'none' }
  | { type: 'upload' }
  | { type: 'delete' }
  | { type: 'adjust' };

// Helper functions to create operation states
const createNoneState = (): OperationState => ({ type: 'none' });
const createUploadState = (): OperationState => ({ type: 'upload' });
const createDeleteState = (): OperationState => ({ type: 'delete' });
const createAdjustState = (): OperationState => ({ type: 'adjust' });

// Helper to check operation state
const isOperationType = (state: OperationState, type: 'none' | 'upload' | 'delete' | 'adjust'): boolean => {
  return state.type === type;
};

interface UsePhotoEditorOptions {
  patient: PatientProfile;
  isUploading: boolean;
  onPhotoUpdate: (file: File, adjustments?: PhotoAdjustments) => Promise<void>;
  onPhotoDelete: () => Promise<void>;
  onRefreshRequest?: (patientId: PatientId) => Promise<void>;
  defaultExpanded?: boolean;
}

//------------------------------------------------------------------------------
// MAIN HOOK IMPLEMENTATION
//------------------------------------------------------------------------------

export const usePhotoEditor = ({
  patient,
  isUploading,
  onPhotoUpdate,
  onPhotoDelete,
  onRefreshRequest,
  defaultExpanded = true
}: UsePhotoEditorOptions) => {

  //----------------------------------------------------------------------------
  // STATE DEFINITIONS
  //---

  // State for component mode
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  
  // State for photo adjustments
  const [scale, setScale] = useState(() => patient.photo?.adjustments?.scale ?? 1);
  const [position, setPosition] = useState(() => patient.photo?.adjustments?.position ?? { x: 50, y: 50 });
  const [adjustmentsLoaded, setAdjustmentsLoaded] = useState(!!patient.photo?.adjustments);
  const [lastSavedAdjustments, setLastSavedAdjustments] = useState<{scale: number, position: {x: number, y: number}} | null>(
    patient.photo?.adjustments ? {
      scale: patient.photo.adjustments.scale,
      position: { ...patient.photo.adjustments.position }
    } : null
  );
  
  // State to track if adjustments have changed
  const [adjustmentsChanged, setAdjustmentsChanged] = useState(false);
  
  // State for local patient
  const [localPatient, setLocalPatient] = useState<PatientProfile>(patient);
  
  // State for image loading
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  // State for dragging functionality
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // State for camera operation
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // Refs for DOM elements
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // State for file tracking
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [patientId, setPatientId] = useState(() => patient?.id);
  
  // Local photo state to improve UI responsiveness
  const [localPhotoUrl, setLocalPhotoUrl] = useState<string | null>(patient.photo?.url || null);
  const [photoDeleted, setPhotoDeleted] = useState(false);
  const [pendingOperation, setPendingOperation] = useState<OperationState>(createNoneState());
  
  // Track operation timeouts to avoid UI getting stuck
  const operationTimeoutRef = useRef<number | null>(null);
  
  // Track adjustment debounce timer
  const adjustmentTimerRef = useRef<number | null>(null);

  // Track if the component is mounted to avoid state updates after unmount
  const isMounted = useRef(true);

  //----------------------------------------------------------------------------
  // LIFECYCLE EFFECTS
  //----------------------------------------------------------------------------
  
  // Cleanup effect
  useEffect(() => {
    return () => {
      isMounted.current = false;
      
      // Clear any pending timeouts
      if (operationTimeoutRef.current) {
        window.clearTimeout(operationTimeoutRef.current);
      }
      
      if (adjustmentTimerRef.current) {
        window.clearTimeout(adjustmentTimerRef.current);
      }

      // Clean up any camera streams if active
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);
  
  // Update localPatient when patient changes
  useEffect(() => {
    // Only update the local patient when we're not in the middle of an operation
    // or if the patient ID has changed
    if (isOperationType(pendingOperation, 'none') || patient.id !== patientId) {
      setLocalPatient(patient);
    }
  }, [patient, pendingOperation, patientId]);

  // Refresh Firebase auth token periodically to keep photo access valid
  useEffect(() => {
    const refreshAuthToken = async () => {
      const auth = getAuth();
      if (auth.currentUser) {
        try {
          await auth.currentUser.getIdToken(true);
          console.log('Firebase auth token refreshed');
        } catch (error) {
          console.error('Error refreshing auth token:', error);
        }
      }
    };

    // Refresh token every 30 minutes
    const intervalId = window.setInterval(refreshAuthToken, 30 * 60 * 1000);
    
    // Also refresh immediately if we have a photo
    if (patient.photo?.url) {
      refreshAuthToken();
    }
    
    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  // Set timeout for image loading
  useEffect(() => {
    const timeoutId = patient.photo?.url && !isImageLoaded && !imageError
      ? setTimeout(() => {
          if (isMounted.current) {
            console.warn('Image loading timed out:', patient.photo?.url);
            setImageError(true);
          }
        }, 15000) // 15 second timeout for image loading
      : undefined;
    
    return () => timeoutId && clearTimeout(timeoutId);
  }, [patient.photo?.url, isImageLoaded, imageError]);

  // Set a safeguard timeout for operations to prevent infinite spinners
  useEffect(() => {
    if (!isOperationType(pendingOperation, 'none')) {
      // Clear any existing timeout first
      if (operationTimeoutRef.current) {
        window.clearTimeout(operationTimeoutRef.current);
      }
      
      // Set a new timeout to auto-clear pending operations after 15 seconds
      operationTimeoutRef.current = window.setTimeout(() => {
        if (isMounted.current && !isOperationType(pendingOperation, 'none')) {
          console.warn(`Operation ${pendingOperation.type} timed out - forcing completion`);
          setPendingOperation(createNoneState());
          
          // If this was a delete operation, make sure UI shows photo as deleted
          if (isOperationType(pendingOperation, 'delete')) {
            setLocalPhotoUrl(null);
            setPhotoDeleted(true);
          }
          
          // For adjust operations, revert to last known good state
          if (isOperationType(pendingOperation, 'adjust') && lastSavedAdjustments) {
            setScale(lastSavedAdjustments.scale);
            setPosition(lastSavedAdjustments.position);
          }
        }
      }, 15000); // 15 second timeout
    }
    
    return () => {
      if (operationTimeoutRef.current) {
        window.clearTimeout(operationTimeoutRef.current);
      }
    };
  }, [pendingOperation, lastSavedAdjustments]);

  // Reset states when patient changes
  useEffect(() => {
    if (patient.id !== patientId) {
      setPatientId(patient.id);
      setIsImageLoaded(false);
      setImageError(false);
      setNeedsRefresh(false);
      setPhotoDeleted(false);
      setPendingOperation(createNoneState());
      setAdjustmentsChanged(false);
      
      // Reset adjustments
      if (patient.photo?.adjustments) {
        setScale(patient.photo.adjustments.scale);
        setPosition(patient.photo.adjustments.position);
        setLastSavedAdjustments({
          scale: patient.photo.adjustments.scale,
          position: { ...patient.photo.adjustments.position }
        });
      } else {
        setScale(1);
        setPosition({ x: 50, y: 50 });
        setLastSavedAdjustments(null);
      }
      
      setAdjustmentsLoaded(true);
    }
    
    // Update local photo URL when patient data changes
    // But only if we don't have a pending operation
    if (isOperationType(pendingOperation, 'none') && patient.photo?.url !== localPhotoUrl && !photoDeleted) {
      setLocalPhotoUrl(patient.photo?.url || null);
    }
    
    // If patient data shows no photo and we thought one was deleted, confirm this state
    if (!patient.photo && photoDeleted) {
      // This confirms our deletion worked
      setPhotoDeleted(true);
      setLocalPhotoUrl(null);
      setPendingOperation(createNoneState());
    }
  }, [patient, patient.id, patientId, localPhotoUrl, pendingOperation, photoDeleted]);

  // Track when upload/delete operations have completed
  useEffect(() => {
    // Check if an operation was in progress and has just completed
    if (!isOperationType(pendingOperation, 'none') && !isUploading) {
      // Handle specific operation types 
      if (isOperationType(pendingOperation, 'delete')) {
        // Firebase operation completed successfully
        setPhotoDeleted(true);
        setLocalPhotoUrl(null);
        setPendingOperation(createNoneState());
      } else if (isOperationType(pendingOperation, 'upload')) {
        // Only clear operation if no refresh is needed
        if (!needsRefresh) {
          setPendingOperation(createNoneState());
        }
      } else if (isOperationType(pendingOperation, 'adjust')) {
        // Adjustment complete - update lastSavedAdjustments
        setLastSavedAdjustments({
          scale,
          position: { ...position }
        });
        setAdjustmentsChanged(false); // Reset changes flag
        setPendingOperation(createNoneState());
      }
      
      // If we need to refresh, do it now
      if (needsRefresh && onRefreshRequest) {
        const refreshData = async () => {
          try {
            console.log("Refreshing patient data from server");
            await onRefreshRequest(patient.id);
            // After refresh is completed, reset the flags
            if (isMounted.current) {
              setNeedsRefresh(false);
              setPendingOperation(createNoneState());
              setAdjustmentsChanged(false); // Reset after refresh
            }
          } catch (error) {
            console.error("Error refreshing patient data:", error);
            if (isMounted.current) {
              setPendingOperation(createNoneState());
            }
          }
        };
        
        refreshData();
      }
    }
  }, [isUploading, needsRefresh, onRefreshRequest, patient.id, pendingOperation, scale, position]);

//----------------------------------------------------------------------------
  // HELPER FUNCTIONS
  //----------------------------------------------------------------------------

  // Helper function to update local patient photo immediately
  const updateLocalPatientPhoto = useCallback((adjustments: PhotoAdjustments) => {
    if (!localPatient.photo) return;
    
    setLocalPatient(prev => ({
      ...prev,
      photo: prev.photo ? {
        ...prev.photo,
        adjustments
      } : undefined
    }));
  }, [localPatient.photo]);

  // Check if adjustments have actually changed significantly
  const haveAdjustmentsChanged = useCallback(() => {
    if (!lastSavedAdjustments) return true;
    
    // Use tiny thresholds for floating point comparison
    const scaleChanged = Math.abs(lastSavedAdjustments.scale - scale) > 0.001;
    const posXChanged = Math.abs(lastSavedAdjustments.position.x - position.x) > 0.1;
    const posYChanged = Math.abs(lastSavedAdjustments.position.y - position.y) > 0.1;
    
    return scaleChanged || posXChanged || posYChanged;
  }, [lastSavedAdjustments, scale, position]);

//----------------------------------------------------------------------------
// PHOTO ADJUSTMENT METHODS
//----------------------------------------------------------------------------
  
  // Photo adjustment methods
  const updateAdjustments = async () => {
    if (!localPatient.photo || imageError) return;
    
    try {
      // Skip update if adjustments haven't changed significantly
      if (!haveAdjustmentsChanged()) {
        console.log("Adjustments haven't changed significantly - skipping update");
        return;
      }
      
      console.log("Updating adjustments with: scale=", scale, "position=", position);
      console.log("Previous adjustments were: scale=", lastSavedAdjustments?.scale, "position=", lastSavedAdjustments?.position);
      
      if (selectedFile) {
        setPendingOperation(createUploadState());
        await onPhotoUpdate(selectedFile, { scale, position });
        setSelectedFile(null);
        setNeedsRefresh(true);
        return;
      }
      
      // For adjustments only, use a special dummy file approach
      console.log("Updating adjustments only");
      
      // Create a dummy placeholder for adjustment-only updates
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      
      // Update local state immediately for instant visual feedback
      updateLocalPatientPhoto({ scale, position });
      setAdjustmentsChanged(true);
      
      canvas.toBlob(async (blob) => {
        if (blob) {
          const dummyFile = new File([blob], 'adjustment.png', { type: 'image/png' });
          try {
            setPendingOperation(createAdjustState());
            
            // Update local state immediately for response feedback
            setLastSavedAdjustments({
              scale,
              position: { ...position }
            });
            
            // Send update to server
            await onPhotoUpdate(dummyFile, { scale, position });
            
            // Force refresh patient data to ensure server changes are reflected
            if (onRefreshRequest) {
              try {
                console.log('Refreshing patient data after adjustment');
                await onRefreshRequest(patient.id);
              } catch (refreshError) {
                console.error('Error refreshing patient data:', refreshError);
              }
            }
          } catch (error) {
            console.error("Error updating adjustments:", error);
            if (isMounted.current) {
              setPendingOperation(createNoneState());
              
              // Revert to last known good adjustments
              if (lastSavedAdjustments) {
                setScale(lastSavedAdjustments.scale);
                setPosition(lastSavedAdjustments.position);
                
                // Also revert the local patient
                if (lastSavedAdjustments) {
                  updateLocalPatientPhoto(lastSavedAdjustments);
                }
              }
            }
          }
        }
      }, 'image/png');
    } catch (error) {
      console.error("Error in updateAdjustments:", error);
      if (isMounted.current) {
        setPendingOperation(createNoneState());
        
        // Revert to last known good adjustments
        if (lastSavedAdjustments) {
          setScale(lastSavedAdjustments.scale);
          setPosition(lastSavedAdjustments.position);
          
          // Also revert the local patient
          updateLocalPatientPhoto(lastSavedAdjustments);
        }
      }
    }
  };

  // Debounced version of updateAdjustments
  const debouncedUpdateAdjustments = useCallback(() => {
    // Clear any existing timer
    if (adjustmentTimerRef.current) {
      window.clearTimeout(adjustmentTimerRef.current);
    }
    
    // Set a new timer
    adjustmentTimerRef.current = window.setTimeout(() => {
      updateAdjustments();
    }, 500); // 500ms debounce
  }, []);

  // Handle done editing button press
  const handleDoneEditing = async () => {
    // Ensure any pending adjustments are committed
    if (adjustmentTimerRef.current) {
      window.clearTimeout(adjustmentTimerRef.current);
    }
    
    // Store current values before UI updates
    const currentScale = scale;
    const currentPosition = {...position};
    const wasPhotoDeleted = photoDeleted;
    const hasPhoto = !!localPatient.photo?.url && !imageError;
    
    // Exit editing mode immediately to prevent flickering
    setIsEditing(false);
    
    // Silently handle the save operation without UI changes
    
    // Skip further processing for deleted or missing photos
    if (wasPhotoDeleted || !hasPhoto) {
      // For deleted photos, ensure UI state is correct
      if (wasPhotoDeleted) {
        setLocalPhotoUrl(null);
      }
      
      // Clear any pending operations
      setPendingOperation(createNoneState());
      return;
    }
    
    try {
      // Update local state (this happens after editing mode is turned off)
      updateLocalPatientPhoto({
        scale: currentScale,
        position: currentPosition
      });
      
      // Save the current adjustments as the last saved state immediately
      setLastSavedAdjustments({
        scale: currentScale,
        position: currentPosition
      });
      
      // Set operation state (but user won't see a loading indicator)
      setPendingOperation(createAdjustState());
      
      // Process the photo adjustment in the background 
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      
      // Draw something to make a valid file
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.01)';
        ctx.fillRect(0, 0, 1, 1);
      }
      
      // Create the adjustment blob and process in background
      canvas.toBlob(async (blob) => {
        if (blob) {
          const dummyFile = new File([blob], 'adjustment.png', { type: 'image/png' });
          
          try {
            // Send to server silently
            await onPhotoUpdate(dummyFile, { 
              scale: currentScale, 
              position: currentPosition 
            });
            
            // Update local states if still mounted
            if (isMounted.current) {
              setLocalPatient(prev => ({
                ...prev,
                photo: prev.photo ? {
                  ...prev.photo,
                  adjustments: {
                    scale: currentScale,
                    position: currentPosition
                  }
                } : undefined
              }));
            }
            
            // Refresh data in the background
            if (onRefreshRequest && isMounted.current) {
              try {
                await onRefreshRequest(patient.id);
              } catch (refreshError) {
                console.error("Error refreshing patient data:", refreshError);
              }
            }
          } catch (error) {
            console.error("Error updating adjustments on done:", error);
          } finally {
            // Clear the pending operation state
            if (isMounted.current) {
              setPendingOperation(createNoneState());
            }
          }
        } else {
          if (isMounted.current) {
            setPendingOperation(createNoneState());
          }
        }
      }, 'image/png');
    } catch (error) {
      console.error("Error in handleDoneEditing:", error);
      // Ensure we clear any pending states
      setPendingOperation(createNoneState());
    }
  };

  //----------------------------------------------------------------------------
  // FILE HANDLING METHODS
  //----------------------------------------------------------------------------
  
  // File handling methods
  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setSelectedFile(file);
    setImageError(false);
    setIsImageLoaded(false);
    setPhotoDeleted(false);
    
    // Create a temporary URL to display the image immediately
    const tempUrl = URL.createObjectURL(file);
    setLocalPhotoUrl(tempUrl);
    
    try {
      setPendingOperation(createUploadState());
      await onPhotoUpdate(file, { scale, position });
      setNeedsRefresh(true);
    } catch (error) {
      console.error("Error uploading photo:", error);
      if (isMounted.current) {
        setPendingOperation(createNoneState());
        // Revert to original photo if upload failed
        setLocalPhotoUrl(patient.photo?.url || null);
      }
    }
  }, [onPhotoUpdate, scale, position, patient.photo?.url]);

  const handleDeletePhoto = useCallback(async () => {
    try {
      // Immediately update UI for better user experience
      setPhotoDeleted(true);
      setLocalPhotoUrl(null);
      
      // Start the delete operation
      setPendingOperation(createDeleteState());
      await onPhotoDelete();
      
      // After the delete completes, keep the UI in sync
      if (isMounted.current) {
        setPendingOperation(createNoneState());
        setNeedsRefresh(true);
      }
    } catch (error) {
      console.error("Error deleting photo:", error);
      if (isMounted.current) {
        // Revert UI if deletion failed
        setPhotoDeleted(false);
        setLocalPhotoUrl(patient.photo?.url || null);
        setPendingOperation(createNoneState());
      }
    }
  }, [onPhotoDelete, patient.photo?.url]);

  //----------------------------------------------------------------------------
  // IMAGE STATE HANDLERS
  //----------------------------------------------------------------------------
  
  // Image state handlers
  const handleImageLoaded = useCallback(() => {
    setIsImageLoaded(true);
    setImageError(false);
  }, []);

  const handleImageError = useCallback(() => {
    console.warn('Error loading image:', patient.photo?.url);
    setImageError(true);
  }, [patient.photo?.url]);

  //----------------------------------------------------------------------------
  // CAMERA METHODS
  //----------------------------------------------------------------------------
  
  // Camera methods
  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      
      setStream(mediaStream);
      setShowCamera(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access the camera. Please check permissions.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  }, [stream]);

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const context = canvas.getContext('2d');
    if (!context) return;
    
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    canvas.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        setSelectedFile(file);
        setIsImageLoaded(false);
        setImageError(false);
        setPhotoDeleted(false);
        
        // Create a temporary URL for immediate display
        const tempUrl = URL.createObjectURL(blob);
        setLocalPhotoUrl(tempUrl);
        
        try {
          setPendingOperation(createUploadState());
          await onPhotoUpdate(file, { scale, position });
          setNeedsRefresh(true);
          stopCamera();
        } catch (error) {
          console.error("Error uploading camera photo:", error);
          if (isMounted.current) {
            setPendingOperation(createNoneState());
            // Revert to original if upload failed
            setLocalPhotoUrl(patient.photo?.url || null);
          }
        }
      }
    }, 'image/jpeg', 0.9);
  }, [onPhotoUpdate, scale, position, patient.photo?.url, stopCamera]);

  //----------------------------------------------------------------------------
  // DRAG HANDLING METHODS
  //----------------------------------------------------------------------------
  
  // Drag handling methods
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!isEditing || !localPatient.photo || imageError) return;
    
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  }, [isEditing, localPatient.photo, imageError]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!isEditing || !localPatient.photo || e.touches.length === 0 || imageError) return;
    
    setIsDragging(true);
    setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  }, [isEditing, localPatient.photo, imageError]);

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging || !localPatient.photo || imageError) return;
    
    // Use requestAnimationFrame for smoother updates
    requestAnimationFrame(() => {
      if (!isDragging) return; // Check again in case state changed
      
      const deltaX = clientX - dragStart.x;
      const deltaY = clientY - dragStart.y;
      
      // Get container size and adjust sensitivity
      const containerSize = containerRef.current?.offsetWidth || 200;
      const sensitivity = 1.5; // Increase for more responsive movement
      const moveFactorX = (deltaX / containerSize) * 100 * (1/scale) * sensitivity;
      const moveFactorY = (deltaY / containerSize) * 100 * (1/scale) * sensitivity;
      
      // Calculate new position with boundaries
      const newX = Math.max(0, Math.min(100, position.x - moveFactorX));
      const newY = Math.max(0, Math.min(100, position.y - moveFactorY));
      
      // Update position state
      setPosition({
        x: newX,
        y: newY
      });
      
      // Update local patient immediately for smooth visual feedback
      updateLocalPatientPhoto({
        scale,
        position: {
          x: newX,
          y: newY
        }
      });
      
      setDragStart({ x: clientX, y: clientY });
      setAdjustmentsChanged(true);
    });
  }, [isDragging, localPatient.photo, imageError, dragStart, scale, position, updateLocalPatientPhoto]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) handleDragMove(e.clientX, e.clientY);
  }, [isDragging, handleDragMove]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (isDragging && e.touches.length > 0) handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
  }, [isDragging, handleDragMove]);

  const handleDragEnd = useCallback(() => {
    if (isDragging && localPatient.photo && !imageError) {
      setIsDragging(false);
      debouncedUpdateAdjustments();
    }
  }, [isDragging, localPatient.photo, imageError, debouncedUpdateAdjustments]);

  //----------------------------------------------------------------------------
  // SCALE HANDLERS
  //----------------------------------------------------------------------------
  
  // Handle scale change
  const handleScaleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newScale = parseFloat(e.target.value);
    setScale(newScale);
    setAdjustmentsChanged(true);
    
    // Update local patient immediately for smooth visual feedback
    updateLocalPatientPhoto({
      scale: newScale,
      position
    });
  }, [position, updateLocalPatientPhoto]);

  const handleScaleChangeEnd = useCallback(() => {
    if (localPatient.photo?.url && !imageError) {
      debouncedUpdateAdjustments();
    }
  }, [localPatient.photo?.url, imageError, debouncedUpdateAdjustments]);

  //----------------------------------------------------------------------------
  // UI INTERACTION HANDLERS
  //----------------------------------------------------------------------------
  
  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Function to forcibly reset operation state
  const resetOperationState = useCallback(() => {
    setPendingOperation(createNoneState());
    if (photoDeleted) {
      setLocalPhotoUrl(null);
    }
    
    // Also reset adjustments to last saved state
    if (lastSavedAdjustments) {
      setScale(lastSavedAdjustments.scale);
      setPosition(lastSavedAdjustments.position);
      
      // Update local patient too
      updateLocalPatientPhoto(lastSavedAdjustments);
    }
  }, [photoDeleted, lastSavedAdjustments, updateLocalPatientPhoto]);

  // For UI consumption, derive a simpler string representation of the operation state
  const operationTypeString = pendingOperation.type;

  //----------------------------------------------------------------------------
  // HOOK RETURN VALUE
  //----------------------------------------------------------------------------
  
  return {
    // State
    isEditing,
    setIsEditing,
    isExpanded,
    showCamera,
    scale,
    position,
    adjustmentsLoaded,
    isImageLoaded,
    imageError,
    isDragging,
    localPatient,
    
    // Local photo state
    localPhotoUrl,
    photoDeleted,
    pendingOperation: operationTypeString, // Return the simple string for the UI
    resetOperationState,
    
    // Refs
    fileInputRef,
    videoRef,
    canvasRef,
    containerRef,
    
    // Handlers
    handleDoneEditing,
    handleFileSelect,
    handleDeletePhoto,
    handleImageLoaded,
    handleImageError,
    startCamera,
    stopCamera,
    capturePhoto,
    handleMouseDown,
    handleMouseMove,
    handleDragEnd,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd: handleDragEnd,
    handleScaleChange,
    handleScaleChangeEnd,
    handleUploadClick
  };
};

export default usePhotoEditor;