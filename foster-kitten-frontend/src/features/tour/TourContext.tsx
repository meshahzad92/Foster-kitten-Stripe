/**
 * File: TourContext.tsx
 * Path: src/features/tour
 * 
 * TOUR SYSTEM - NAVIGATION AND STATE MANAGEMENT
 * 
 * This file contains the core logic for the interactive tour system.
 * 
 * ⚠️  COMPLEXITY WARNING ⚠️
 * This component contains sophisticated navigation logic that works around
 * React Router's user-driven design to provide automated, sequential navigation.
 * The complexity here is necessary but should be well understood before making changes.
 * 
 * Key Features:
 * - Automated navigation between tour steps
 * - Navigation deduplication to prevent browser throttling
 * - Intelligent nested route handling
 * - Pause/resume functionality with page restoration
 * - First-time user detection and auto-start
 * 
 * For detailed documentation, see: /docs/tour.md
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { TourContextType, TourState, TourStep } from './types';
import { TOUR_STEPS } from './tourSteps';

const TourContext = createContext<TourContextType | undefined>(undefined);

interface TourProviderProps {
  children: ReactNode;
}

const TOUR_STORAGE_KEY = 'foster-kitten-tour-completed';

export const TourProvider: React.FC<TourProviderProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [tourState, setTourState] = useState<TourState>({
    isActive: false,
    isPaused: false,
    currentStepIndex: 0,
    totalSteps: TOUR_STEPS.length,
    isFirstTime: !localStorage.getItem(TOUR_STORAGE_KEY),
    hasCompletedTour: !!localStorage.getItem(TOUR_STORAGE_KEY)
  });

  const [pausedAtPage, setPausedAtPage] = useState<string | null>(null);

  // Get current step
  const currentStep: TourStep | null = tourState.isActive && tourState.currentStepIndex < TOUR_STEPS.length 
    ? TOUR_STEPS[tourState.currentStepIndex] 
    : null;

  // Auto-start tour for first-time users on HomePage
  useEffect(() => {
    if (tourState.isFirstTime && !tourState.hasCompletedTour && location.pathname === '/home') {
      const timer = setTimeout(() => {
        setTourState(prev => ({ ...prev, isActive: true }));
      }, 1000); // Small delay to let page load
      
      return () => clearTimeout(timer);
    }
  }, [location.pathname, tourState.isFirstTime, tourState.hasCompletedTour]);

  // Handle page navigation based on current step
  // 
  // COMPLEXITY WARNING: This effect handles automated navigation for the tour system.
  // The complexity here is necessary because the tour forces sequential navigation
  // patterns that conflict with React Router's user-driven navigation design.
  //
  // Key challenges solved:
  // 1. Nested routes (like /patients/records) causing navigation loops
  // 2. Rapid navigation attempts triggering browser throttling
  // 3. Query parameter changes (like tab switches) within the same page
  // 4. Maintaining tour state consistency across navigation
  useEffect(() => {
    if (currentStep && tourState.isActive && !tourState.isPaused) {
      // Parse the target page URL to separate path from query parameters
      const [targetPath, targetQuery] = currentStep.targetPage.split('?');
      const currentPath = location.pathname;
      const currentQuery = location.search.substring(1);
      
      // Determine if navigation is needed using intelligent route matching
      const needsNavigation = (() => {
        // Case 1: Same path, different query parameters (e.g., tab switches)
        if (targetPath === currentPath) {
          return targetQuery && targetQuery !== currentQuery;
        }
        
        // Case 2: Nested routes (e.g., /patients/records)
        // Problem: Nested routes can cause navigation loops where React Router
        // redirects /patients to /patients/records, triggering repeated navigation
        // Solution: If both paths are in the same route family and current path
        // starts with target path, consider navigation complete
        if (targetPath.startsWith('/patients/') && currentPath.startsWith('/patients/')) {
          return !currentPath.startsWith(targetPath);
        }
        
        // Case 3: Different page families - require exact path match
        return targetPath !== currentPath;
      })();
      
      if (needsNavigation) {
        // Navigation Deduplication System
        // Problem: React's strict mode and complex routing can cause the same
        // navigation to be attempted multiple times rapidly, triggering browser
        // throttling protection (Chrome error: "Throttling navigation to prevent hanging")
        // Solution: Track the last navigation attempt in sessionStorage and
        // only navigate if the target has actually changed
        const navigationKey = `${targetPath}-${targetQuery || ''}`;
        const lastNavigation = sessionStorage.getItem('lastTourNavigation');
        
        if (lastNavigation !== navigationKey) {
          sessionStorage.setItem('lastTourNavigation', navigationKey);
          navigate(currentStep.targetPage);
        }
      }
    }
  }, [currentStep?.targetPage, location.pathname, location.search, navigate, tourState.isActive, tourState.isPaused]);

  const startTour = () => {
    sessionStorage.removeItem('lastTourNavigation'); // Clear navigation tracking
    setTourState(prev => ({
      ...prev,
      isActive: true,
      isPaused: false,
      currentStepIndex: 0
    }));
    
    // Navigate to first step's target page
    if (TOUR_STEPS[0]) {
      navigate(TOUR_STEPS[0].targetPage);
    }
  };

  const pauseTour = () => {
    // Store current page when pausing
    if (currentStep) {
      setPausedAtPage(currentStep.targetPage);
    }
    setTourState(prev => ({
      ...prev,
      isPaused: true
    }));
  };

  const resumeTour = () => {
    setTourState(prev => ({
      ...prev,
      isPaused: false
    }));
    
    // Navigate back to the page where tour was paused
    if (pausedAtPage && currentStep) {
      navigate(pausedAtPage);
      setPausedAtPage(null);
    }
  };

  const nextStep = () => {
    setTourState(prev => {
      const nextIndex = prev.currentStepIndex + 1;
      
      if (nextIndex >= TOUR_STEPS.length) {
        // Tour completed
        localStorage.setItem(TOUR_STORAGE_KEY, 'true');
        return {
          ...prev,
          isActive: false,
          hasCompletedTour: true,
          isFirstTime: false
        };
      }
      
      return {
        ...prev,
        currentStepIndex: nextIndex
      };
    });
  };

  const navigateAndAdvance = (path: string) => {
    // Navigate and Advance Strategy
    // Problem: Original approach of navigate-then-advance caused tour dialog flickering
    // because navigation would temporarily break the tour state before advancing
    // Solution: Advance the step first, then let the navigation effect handle the URL change
    // This keeps the tour dialog visible throughout the transition
    nextStep();
    // Note: The navigation effect above will detect the new step's targetPage
    // and handle the actual navigation automatically
  };

  const previousStep = () => {
    setTourState(prev => ({
      ...prev,
      currentStepIndex: Math.max(0, prev.currentStepIndex - 1)
    }));
  };

  const skipTour = () => {
    localStorage.setItem(TOUR_STORAGE_KEY, 'true');
    sessionStorage.removeItem('lastTourNavigation'); // Clear navigation tracking
    setTourState(prev => ({
      ...prev,
      isActive: false,
      isPaused: false,
      hasCompletedTour: true,
      isFirstTime: false
    }));
  };

  const endTour = () => {
    localStorage.setItem(TOUR_STORAGE_KEY, 'true');
    sessionStorage.removeItem('lastTourNavigation'); // Clear navigation tracking
    setTourState(prev => ({
      ...prev,
      isActive: false,
      isPaused: false,
      hasCompletedTour: true,
      isFirstTime: false
    }));
  };

  const goToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < TOUR_STEPS.length) {
      setTourState(prev => ({
        ...prev,
        currentStepIndex: stepIndex
      }));
    }
  };

  const value: TourContextType = {
    tourState,
    currentStep,
    startTour,
    nextStep,
    previousStep,
    skipTour,
    endTour,
    pauseTour,
    resumeTour,
    goToStep,
    navigateAndAdvance
  };

  return (
    <TourContext.Provider value={value}>
      {children}
    </TourContext.Provider>
  );
};

export const useTour = (): TourContextType => {
  const context = useContext(TourContext);
  if (!context) {
    throw new Error('useTour must be used within a TourProvider');
  }
  return context;
};