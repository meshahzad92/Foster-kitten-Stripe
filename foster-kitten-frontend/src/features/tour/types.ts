/**
 * File: types.ts
 * Path: src/features/tour
 */

import { ReactNode } from 'react';

export interface TourStep {
  id: string;
  title: string;
  icon?: ReactNode;
  content: string;
  targetPage: string;
  targetElement?: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  size?: 'small' | 'medium' | 'large';
  showNext?: boolean;
  showPrevious?: boolean;
  showSkip?: boolean;
  animation?: 'bounce' | 'pulse' | 'fade' | 'slide';
  delay?: number;
}

export interface TourState {
  isActive: boolean;
  isPaused: boolean;
  currentStepIndex: number;
  totalSteps: number;
  isFirstTime: boolean;
  hasCompletedTour: boolean;
}

export interface TourContextType {
  tourState: TourState;
  currentStep: TourStep | null;
  startTour: () => void;
  nextStep: () => void;
  previousStep: () => void;
  skipTour: () => void;
  endTour: () => void;
  pauseTour: () => void;
  resumeTour: () => void;
  goToStep: (stepIndex: number) => void;
  navigateAndAdvance: (path: string) => void;
}