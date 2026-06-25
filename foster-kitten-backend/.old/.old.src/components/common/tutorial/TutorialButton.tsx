/**
 * File: TutorialButton.tsx
 * Path: src/components/common/tutorial
 */

// src/components/common/tutorial/TutorialButton.tsx
import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle } from 'lucide-react';
import TutorialMenu from '@/components/common/tutorial/TutorialMenu';

interface TutorialButtonProps {
  topics: {
    id: string;
    title: string;
  }[];
  onSelectTopic: (topicId: string) => void;
  className?: string;
}

const TutorialButton: React.FC<TutorialButtonProps> = ({ 
  topics, 
  onSelectTopic,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Handle clicks outside to close the menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current && 
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleTopicSelect = (topicId: string) => {
    onSelectTopic(topicId);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full text-purple-500 hover:bg-purple-50 transition-colors"
        aria-label="Help and tutorials"
        title="Help and tutorials"
      >
        <HelpCircle className="h-6 w-6" />
      </button>

      {isOpen && (
        <div 
          ref={menuRef} 
          className="absolute left-0 top-full mt-2 z-50 w-64 bg-white rounded-lg shadow-lg border border-purple-100"
        >
          <TutorialMenu 
            topics={topics} 
            onSelectTopic={handleTopicSelect} 
          />
        </div>
      )}
    </div>
  );
};

export default TutorialButton;