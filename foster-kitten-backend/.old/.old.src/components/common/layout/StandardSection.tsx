/**
 * File: StandardSection.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/StandardSection.tsx
import React, { useState, ReactNode } from 'react';
import { ChevronDown, ChevronUp, Pencil, X } from 'lucide-react';

type ThemeColor = 'purple' | 'blue' | 'green' | 'amber';

interface StandardSectionProps {
  title: string;
  children: ReactNode;
  isEditing?: boolean;
  onEditToggle?: (isEditing: boolean) => void;
  theme?: ThemeColor;
  defaultExpanded?: boolean;
  className?: string;
  collapsedContent?: ReactNode;
  isCollapsible?: boolean; // Added to allow disabling collapse
}

export const StandardSection: React.FC<StandardSectionProps> = ({
  title,
  children,
  isEditing = false,
  onEditToggle,
  theme = 'blue',
  defaultExpanded = false,
  className = '',
  collapsedContent,
  isCollapsible = true
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  
  const themeColors = {
    purple: 'bg-purple-100 border-purple-300',
    blue: 'bg-blue-100 border-blue-300',
    green: 'bg-green-100 border-green-300',
    amber: 'bg-amber-100 border-amber-300',
  };

  const toggleEdit = () => {
    if (onEditToggle) {
      onEditToggle(!isEditing);
    }
  };

  const toggleExpanded = () => {
    if (isCollapsible) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div className={`border rounded-lg overflow-hidden shadow-sm ${themeColors[theme]} ${className} ${!isExpanded && isCollapsible ? 'compact-section' : ''}`}>
      {/* Header with title and buttons */}
      <div className="flex items-center justify-between p-4">
        <h3 className="text-lg font-medium">{title}</h3>
        <div className="flex space-x-2">
          {onEditToggle && (
            <button
              onClick={toggleEdit}
              className="p-1 rounded-full hover:bg-white/50"
              aria-label={isEditing ? "Cancel editing" : "Edit"}
              type="button"
            >
              {isEditing ? (
                <X className="h-5 w-5" />
              ) : (
                <Pencil className="h-5 w-5" />
              )}
            </button>
          )}
          {isCollapsible && (
            <button
              onClick={toggleExpanded}
              className="p-1 rounded-full hover:bg-white/50"
              aria-label={isExpanded ? "Collapse" : "Expand"}
              type="button"
            >
              {isExpanded ? (
                <ChevronUp className="h-5 w-5" />
              ) : (
                <ChevronDown className="h-5 w-5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Display collapsed content if section is collapsed */}
      {!isExpanded && isCollapsible && collapsedContent && (
        <div className="px-4 pb-4 -mt-2">
          {collapsedContent}
        </div>
      )}

      {/* Content section, shown only when expanded */}
      {(isExpanded || !isCollapsible) && (
        <div className="bg-white p-4">
          {children}
        </div>
      )}
    </div>
  );
};

export default StandardSection;