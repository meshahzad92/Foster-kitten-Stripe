/**
 * File: TutorialContent.tsx
 * Path: src/components/common/tutorial
 */

// src/components/common/tutorial/TutorialContent.tsx
import React from 'react';
import { X } from 'lucide-react';
import ContextualMessage from '../ui/ContextualMessage';

export interface TutorialStep {
  title: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
}

interface TutorialContentProps {
  tutorial: TutorialStep;
  onClose: () => void;
}

const TutorialContent: React.FC<TutorialContentProps> = ({ tutorial, onClose }) => {
  return (
    <div className="relative mb-6">
      <ContextualMessage
        title={tutorial.title}
        type="hint"
        icon={tutorial.icon}
        className="pr-12 text-left" // Increased right padding to give more space for close button
      >
        {tutorial.content}
      </ContextualMessage>
      
      {/* Enhanced close button with improved visual separation using rose garden palette */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full 
                  bg-rose-400 hover:bg-rose-500
                  text-white shadow-md hover:shadow-lg
                  transition-all duration-200 
                  border-2 border-purple-300"
        aria-label="Close tutorial"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
};

export default TutorialContent;