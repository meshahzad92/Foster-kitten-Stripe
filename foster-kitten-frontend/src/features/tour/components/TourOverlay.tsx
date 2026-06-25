/**
 * File: TourOverlay.tsx
 * Path: src/features/tour/components
 * 
 * TOUR SYSTEM - UI OVERLAY AND ELEMENT HIGHLIGHTING
 * 
 * This component renders the tour dialog and manages element highlighting.
 * 
 * ⚠️  COMPLEXITY WARNING ⚠️
 * This component contains sophisticated DOM manipulation and timing logic
 * to handle element highlighting across page navigation and dynamic content.
 * 
 * Key Features:
 * - Tour dialog rendering with responsive positioning
 * - Element highlighting with retry mechanism
 * - Special highlight handling for edge elements (tabs)
 * - Dynamic CSS injection for animations
 * - Pause/resume state management
 * 
 * For detailed documentation, see: /docs/tour.md
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  LinearProgress,
  Fade,
  Grow,
  Slide
} from '@mui/material';
import {
  Close,
  ArrowForward,
  ArrowBack,
  CheckCircle
} from '@mui/icons-material';
import { useTour } from '../TourContext';

const TourOverlay: React.FC = () => {
  const { tourState, currentStep, nextStep, previousStep, skipTour, endTour, pauseTour, resumeTour, navigateAndAdvance } = useTour();
  const navigate = useNavigate();
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);
  const [elementRect, setElementRect] = useState<DOMRect | null>(null);
  const mutationObserverRef = React.useRef<MutationObserver | null>(null);

  // Define getDialogPosition function early to avoid hoisting issues
  const getDialogPosition = (): React.CSSProperties => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    if (tourState.isPaused) {
      // Centered resume button above navigation bar, sized for content only
      const isMobile = viewportWidth < 600;
      return {
        position: 'fixed',
        bottom: '100px', // Above navigation bar
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'auto',
        minWidth: '200px',
        maxWidth: Math.min(300, viewportWidth - 40),
        height: 'auto',
        minHeight: 'auto', // Let it size to content
        maxHeight: '80px', // Constrain height to just fit the button
        zIndex: 1002, // Above navigation
        margin: '0 auto'
      };
    }
    
    // Responsive dialog positioned lower on screen, above BaseHeader
    const isMobile = viewportWidth < 600;
    const dialogWidth = isMobile ? viewportWidth - 20 : Math.min(500, viewportWidth - 40);
    const dialogHeight = Math.min(400, viewportHeight - 40);
    const baseHeaderHeight = 64; // Standard BaseHeader height
    const spaceAboveHeader = 20; // Space between dialog and header
    
    return {
      position: 'fixed',
      bottom: baseHeaderHeight + spaceAboveHeader,
      left: '50%',
      transform: 'translateX(-50%)',
      width: dialogWidth,
      maxWidth: isMobile ? 'none' : '500px',
      maxHeight: dialogHeight,
      minHeight: '200px',
      margin: isMobile ? '10px' : '0'
    };
  };

  // Element Highlighting System
  // 
  // This effect manages the visual highlighting of UI elements during the tour.
  // The complexity handles timing issues between navigation and DOM rendering.
  useEffect(() => {
    // Immediate cleanup of ALL highlights and inline styles
    document.querySelectorAll('.tour-highlight').forEach(el => {
      el.classList.remove('tour-highlight');
      // Clear inline styles for tabs
      if (el.id && el.id.startsWith('tab-')) {
        (el as HTMLElement).style.removeProperty('box-shadow');
        (el as HTMLElement).style.removeProperty('border-radius');
        (el as HTMLElement).style.removeProperty('animation');
      }
      const interval = (el as any)._tourHighlightInterval;
      if (interval) {
        clearInterval(interval);
        delete (el as any)._tourHighlightInterval;
      }
    });
    
    // Also clean up any elements that might have inline styles but not tour-highlight class
    document.querySelectorAll('[id^="tab-"]').forEach(el => {
      (el as HTMLElement).style.removeProperty('box-shadow');
      (el as HTMLElement).style.removeProperty('border-radius');
      (el as HTMLElement).style.removeProperty('animation');
      const interval = (el as any)._tourHighlightInterval;
      if (interval) {
        clearInterval(interval);
        delete (el as any)._tourHighlightInterval;
      }
    });
    
    // Disconnect any existing mutation observer
    if (mutationObserverRef.current) {
      mutationObserverRef.current.disconnect();
      mutationObserverRef.current = null;
    }

    if (currentStep?.targetElement && tourState.isActive && !tourState.isPaused) {
      
      // Retry mechanism for element detection
      // Problem: When navigating between pages, target elements may not exist immediately
      // Solution: Retry finding the element with exponential backoff
      let retryCount = 0;
      const maxRetries = 20; // Increased to 2 seconds for Material-UI tab animations
      const retryDelay = 100;
      
      const tryHighlight = () => {
        const element = document.querySelector(currentStep.targetElement!) as HTMLElement;
        if (element) {
          // Update component state for potential future use
          setTargetElement(element);
          setElementRect(element.getBoundingClientRect());
          
          // Idempotent highlighting - only add class if not present
          if (!element.classList.contains('tour-highlight')) {
            element.classList.add('tour-highlight');
          }
          
          // For tab elements, add stronger CSS to ensure visibility
          if (currentStep.targetElement?.includes('tab-')) {
            // Apply highlight with !important to override Material-UI styles
            element.style.setProperty('box-shadow', 'inset 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3)', 'important');
            element.style.setProperty('border-radius', '8px', 'important');
            element.style.setProperty('animation', 'tourPulseTab 2s infinite', 'important');
          }
          
          // Smart scrolling for different element types
          const rect = element.getBoundingClientRect();
          const isVisible = rect.top >= 0 && rect.bottom <= window.innerHeight && 
                           rect.left >= 0 && rect.right <= window.innerWidth;
          
          if (!isVisible) {
            // Special handling for tab elements in scrollable containers
            if (currentStep.targetElement?.includes('tab-')) {
              // Find the closest scrollable tabs container
              const tabsContainer = element.closest('.MuiTabs-scroller');
              if (tabsContainer) {
                // Calculate scroll position to center the tab
                const containerRect = tabsContainer.getBoundingClientRect();
                const elementRect = element.getBoundingClientRect();
                const scrollLeft = tabsContainer.scrollLeft + 
                  (elementRect.left - containerRect.left) - 
                  (containerRect.width / 2) + (elementRect.width / 2);
                
                tabsContainer.scrollTo({
                  left: Math.max(0, scrollLeft),
                  behavior: 'smooth'
                });
              } else {
                // Fallback to standard scroll
                element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
              }
            } else {
              // Standard scrolling for non-tab elements
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
          
          return true; // Success
        }
        return false; // Element not found yet
      };
      
      // Immediate attempt - handles cases where element already exists
      if (tryHighlight()) {
        // For tabs, also add delayed re-application and scrolling to handle Material-UI animations
        if (currentStep.targetElement?.includes('tab-')) {
          setTimeout(() => {
            tryHighlight();
            // Ensure tab is scrolled into view after MUI animations
            const element = document.querySelector(currentStep.targetElement!) as HTMLElement;
            if (element) {
              const tabsContainer = element.closest('.MuiTabs-scroller');
              if (tabsContainer) {
                const containerRect = tabsContainer.getBoundingClientRect();
                const elementRect = element.getBoundingClientRect();
                const scrollLeft = tabsContainer.scrollLeft + 
                  (elementRect.left - containerRect.left) - 
                  (containerRect.width / 2) + (elementRect.width / 2);
                
                tabsContainer.scrollTo({
                  left: Math.max(0, scrollLeft),
                  behavior: 'smooth'
                });
              }
            }
          }, 300); // After MUI transition
          setTimeout(() => tryHighlight(), 600); // Double-check highlight
        }
        
        return () => {
          if (mutationObserverRef.current) {
            mutationObserverRef.current.disconnect();
            mutationObserverRef.current = null;
          }
          const element = document.querySelector(currentStep.targetElement!) as HTMLElement;
          if (element) {
            element.classList.remove('tour-highlight');
            // Clear inline styles for tabs
            if (element.id && element.id.startsWith('tab-')) {
              element.style.removeProperty('box-shadow');
              element.style.removeProperty('border-radius');
              element.style.removeProperty('animation');
            }
          }
        };
      }
      
      // Delayed retry mechanism for post-navigation rendering
      const retryInterval = setInterval(() => {
        retryCount++;
        if (tryHighlight() || retryCount >= maxRetries) {
          clearInterval(retryInterval);
        }
      }, retryDelay);
      
      return () => {
        clearInterval(retryInterval);
        if (mutationObserverRef.current) {
          mutationObserverRef.current.disconnect();
          mutationObserverRef.current = null;
        }
        // Cleanup highlights and inline styles on effect cleanup
        document.querySelectorAll('.tour-highlight').forEach(el => {
          el.classList.remove('tour-highlight');
          if (el.id && el.id.startsWith('tab-')) {
            (el as HTMLElement).style.removeProperty('box-shadow');
            (el as HTMLElement).style.removeProperty('border-radius');
            (el as HTMLElement).style.removeProperty('animation');
          }
        });
      };
    }
    
    return () => {
      // Disconnect observer and cleanup highlights when tour becomes inactive or paused
      if (mutationObserverRef.current) {
        mutationObserverRef.current.disconnect();
        mutationObserverRef.current = null;
      }
      // Clean up all highlights and inline styles
      document.querySelectorAll('.tour-highlight').forEach(el => {
        el.classList.remove('tour-highlight');
        if (el.id && el.id.startsWith('tab-')) {
          (el as HTMLElement).style.removeProperty('box-shadow');
          (el as HTMLElement).style.removeProperty('border-radius');
          (el as HTMLElement).style.removeProperty('animation');
        }
      });
      // Also clean up any remaining tab styles
      document.querySelectorAll('[id^="tab-"]').forEach(el => {
        (el as HTMLElement).style.removeProperty('box-shadow');
        (el as HTMLElement).style.removeProperty('border-radius');
        (el as HTMLElement).style.removeProperty('animation');
      });
    };
  }, [currentStep?.targetElement, currentStep?.id, tourState.isActive, tourState.isPaused]);

  // Dynamic CSS Injection for Highlight Effects
  // 
  // This effect injects CSS for the tour highlight animations into the document head.
  // The CSS is injected dynamically to avoid conflicts with the app's CSS system.
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      /* Default highlight style for most UI elements */
      .tour-highlight {
        position: relative;
        z-index: 1001 !important;
        box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3) !important;
        border-radius: 8px !important;
        animation: tourPulse 2s infinite;
      }
      
      /* Special handling for tab buttons to prevent cutoff at screen edges */
      /* Problem: Tab buttons at screen edges get their box-shadow cut off */
      /* Solution: Use inset shadow that draws inside the element boundaries */
      .tour-highlight[id^="tab-"] {
        box-shadow: inset 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3) !important;
        animation: tourPulseTab 2s infinite;
      }
      
      /* Animation for regular elements with outer shadow */
      @keyframes tourPulse {
        0%, 100% { 
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3);
        }
        50% { 
          box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.3), 0 0 30px rgba(59, 130, 246, 0.5);
        }
      }
      
      /* Animation for tab elements with inset shadow */
      @keyframes tourPulseTab {
        0%, 100% { 
          box-shadow: inset 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3);
        }
        50% { 
          box-shadow: inset 0 0 0 6px rgba(59, 130, 246, 0.3), 0 0 30px rgba(59, 130, 246, 0.5);
        }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      // Clean up injected CSS when component unmounts
      document.head.removeChild(style);
    };
  }, []);

  if (!tourState.isActive) {
    return null;
  }

  // Render paused state
  if (tourState.isPaused) {
    return (
      <Dialog
        open={true}
        hideBackdrop
        disableScrollLock={true}
        PaperProps={{
          sx: {
            ...(getDialogPosition() as any),
            borderRadius: 2,
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
            border: '2px solid',
            borderColor: 'primary.300',
            backgroundColor: 'white',
            pointerEvents: 'auto', // Allow interaction with resume button
            // Ensure centered positioning on all screen sizes
            '@media (max-width: 600px)': {
              position: 'fixed !important',
              left: '50% !important',
              right: 'unset !important',
              transform: 'translateX(-50%) !important',
              width: 'auto !important',
              minWidth: '200px !important',
              maxWidth: 'calc(100vw - 40px) !important',
              margin: '0 !important'
            }
          }
        }}
        sx={{
          pointerEvents: 'none', // Allow interaction with app behind
          '& .MuiDialog-container': {
            pointerEvents: 'none'
          }
        }}
      >
        <DialogContent sx={{ 
          p: 2, 
          textAlign: 'center',
          minHeight: 'auto',
          '&.MuiDialogContent-root': {
            paddingBottom: '16px'
          }
        }}>
          <Button
            onClick={resumeTour}
            variant="contained"
            size="medium"
            sx={{
              backgroundColor: 'primary.main',
              pointerEvents: 'auto', // Ensure button is clickable
              '&:hover': {
                backgroundColor: 'primary.dark'
              }
            }}
          >
            Resume Tour
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  if (!currentStep) {
    return null;
  }
  

  const progress = ((tourState.currentStepIndex + 1) / tourState.totalSteps) * 100;
  const isLastStep = tourState.currentStepIndex === tourState.totalSteps - 1;
  const isFirstStep = tourState.currentStepIndex === 0;

  const handleNext = () => {
    if (isLastStep) {
      endTour();
    } else {
      nextStep();
    }
  };

  return (
    <>
      {/* Light backdrop - no blur, just slight dimming - hide when paused */}
      <Fade in={tourState.isActive && !tourState.isPaused}>
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            zIndex: 999,
            pointerEvents: 'none' // Allow interaction with UI behind
          }}
        />
      </Fade>

      {/* Tour Dialog */}
      <Dialog
        open={tourState.isActive}
        onClose={() => {}} // Disable closing by clicking outside
        hideBackdrop
        disableScrollLock={true}
        PaperProps={{
          sx: {
            ...(getDialogPosition() as any),
            borderRadius: 3,
            boxShadow: '0 8px 25px -5px rgba(0, 0, 0, 0.15), 0 4px 10px -3px rgba(0, 0, 0, 0.1)',
            border: '2px solid',
            borderColor: 'primary.300',
            backgroundColor: 'white',
            overflow: 'visible',
            // Additional mobile-specific constraints - maintain bottom positioning
            '@media (max-width: 600px)': {
              width: 'calc(100vw - 20px) !important',
              maxWidth: 'none !important',
              left: '10px !important',
              right: '10px !important',
              transform: 'none !important',
              margin: '0 !important'
            },
            '@media (max-height: 600px)': {
              maxHeight: 'calc(100vh - 120px) !important', // Leave space for header
              // Keep bottom positioning even on short screens
            }
          }
        }}
        TransitionComponent={currentStep.animation === 'slide' ? Slide : 
                           currentStep.animation === 'fade' ? Fade : Grow}
        TransitionProps={{
          timeout: currentStep.delay || 300
        }}
      >
        {/* Step Counter */}
        <Box sx={{ mb: 1, px: 3, pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Step {tourState.currentStepIndex + 1} of {tourState.totalSteps}
          </Typography>
          <IconButton
            onClick={skipTour}
            size="small"
            sx={{
              color: 'grey.500',
              '&:hover': {
                backgroundColor: 'grey.100'
              }
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Box>

        <DialogContent sx={{ 
          pb: 1, 
          maxHeight: '300px', 
          overflowY: 'auto',
          fontSize: '1rem'
        }}>

          {/* Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, pr: 4, gap: 1 }}>
            {currentStep.icon && (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {currentStep.icon}
              </Box>
            )}
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600, 
                color: 'primary.main'
              }}
            >
              {currentStep.title}
            </Typography>
          </Box>

          {/* Content */}
          <Typography 
            variant="body1" 
            sx={{ 
              lineHeight: 1.6,
              whiteSpace: 'pre-line',
              color: 'text.primary',
              fontSize: '1rem'
            }}
          >
            {currentStep.content}
          </Typography>

        </DialogContent>

        <DialogActions sx={{ 
          px: { xs: 2, sm: 3 }, 
          pb: { xs: 2, sm: 3 }, 
          pt: 1, 
          gap: 1, 
          flexDirection: 'column' 
        }}>
          {/* Top row - Previous button (always present, disabled when not available) */}
          <Box sx={{ display: 'flex', width: '100%', justifyContent: 'flex-start' }}>
            <Button
              onClick={previousStep}
              startIcon={<ArrowBack />}
              variant="outlined"
              size="small"
              disabled={!currentStep.showPrevious || isFirstStep}
              sx={{ 
                visibility: (!currentStep.showPrevious || isFirstStep) ? 'hidden' : 'visible' 
              }}
            >
              Previous
            </Button>
          </Box>

          {/* Middle row - Pause button */}
          <Box sx={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
            <Button
              onClick={pauseTour}
              variant="outlined"
              size="small"
              fullWidth
              sx={{
                borderColor: 'warning.main',
                color: 'warning.main',
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                '&:hover': {
                  backgroundColor: 'warning.50',
                  borderColor: 'warning.dark'
                }
              }}
            >
              Pause Tour and Explore
            </Button>
          </Box>

          {/* Bottom row - Navigation buttons or Next/Finish button */}
          <Box sx={{ display: 'flex', width: '100%', justifyContent: 'center', gap: 1 }}>
            {/* Special buttons for tour complete step */}
            {currentStep.id === 'tour-complete' && (
              <>
                <Button
                  onClick={() => {
                    endTour();
                    navigate('/subscription');
                  }}
                  variant="contained"
                  size="small"
                  sx={{
                    flex: 1,
                    backgroundColor: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'primary.dark'
                    }
                  }}
                >
                  Subscribe
                </Button>
                <Button
                  onClick={endTour}
                  endIcon={<CheckCircle />}
                  variant="contained"
                  size="small"
                  sx={{
                    flex: 1,
                    backgroundColor: 'success.main',
                    '&:hover': {
                      backgroundColor: 'success.dark'
                    }
                  }}
                >
                  Finish
                </Button>
              </>
            )}

            {/* Navigation helper buttons for specific steps */}
            {currentStep.id === 'navigate-to-logs' && (
              <Button
                onClick={() => navigateAndAdvance('/progress')}
                variant="contained"
                size="small"
                fullWidth
                sx={{
                  backgroundColor: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'primary.dark'
                  }
                }}
              >
                Go to Logs
              </Button>
            )}
            
            {currentStep.id === 'navigate-to-analytics' && (
              <Button
                onClick={() => navigateAndAdvance('/analytics')}
                variant="contained"
                size="small"
                fullWidth
                sx={{
                  backgroundColor: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'primary.dark'
                  }
                }}
              >
                Go to Analytics
              </Button>
            )}
            
            {currentStep.id === 'navigate-to-diagnoses' && (
              <Button
                onClick={() => navigateAndAdvance('/patients/records')}
                variant="contained"
                size="small"
                fullWidth
                sx={{
                  backgroundColor: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'primary.dark'
                  }
                }}
              >
                Go to Records
              </Button>
            )}

            {/* Regular Next/Finish button for other steps */}
            {currentStep.showNext !== false && 
             currentStep.id !== 'navigate-to-logs' && 
             currentStep.id !== 'navigate-to-analytics' && 
             currentStep.id !== 'navigate-to-diagnoses' && 
             currentStep.id !== 'tour-complete' && (
              <Button
                onClick={handleNext}
                endIcon={isLastStep ? <CheckCircle /> : <ArrowForward />}
                variant="contained"
                size="small"
                fullWidth
                sx={{
                  backgroundColor: isLastStep ? 'success.main' : 'primary.main',
                  '&:hover': {
                    backgroundColor: isLastStep ? 'success.dark' : 'primary.dark'
                  }
                }}
              >
                {isLastStep ? 'Finish' : 'Next'}
              </Button>
            )}
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TourOverlay;