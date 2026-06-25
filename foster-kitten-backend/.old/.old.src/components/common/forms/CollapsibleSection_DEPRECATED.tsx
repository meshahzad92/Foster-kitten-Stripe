/**
 * File: CollapsibleSection_DEPRECATED.tsx
 * Path: src/components/common/forms
 */

// CollapsibleSection.tsx

import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface CollapsibleSectionProps {
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  isExpanded,
  onToggle,
  children,
  className = '',
  titleClassName = '',
  contentClassName = '',
  disabled = false,
  icon
}) => (
  <div className={`mb-8 ${className}`}>
    <div className="flex justify-between items-center mb-4">
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        className={`flex items-center text-left text-lg font-medium text-[#636ecf] hover:text-[#4a54b8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${titleClassName}`}
      >
        {icon && <span className="mr-2">{icon}</span>}
        <span>{title}</span>
        {isExpanded ? (
          <ChevronUp className="h-5 w-5 ml-2" />
        ) : (
          <ChevronDown className="h-5 w-5 ml-2" />
        )}
      </button>
    </div>

    {isExpanded && (
      <div className={contentClassName}>
        {children}
      </div>
    )}
  </div>
);

export default CollapsibleSection;