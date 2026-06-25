/**
 * File: SaveButton_DEPRECATED.tsx
 * Path: src/components/common/ui
 */

import { Save } from 'lucide-react';
import React, { useState, CSSProperties } from 'react';

type VariantColors = {
  background: string;
  text: string;
  textHover: string;
  icon: string;
  iconHover: string;
  border: string;
  borderHover: string;
  accent: string;
  shadow: string;
  shadowHover: string;
}

type Variant = 'default' | 'blue' | 'success';

interface SaveButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  variant?: Variant;
  className?: string;
  style?: CSSProperties;
}

const variants: Record<Variant, VariantColors> = {
  default: {
    background: '#FFFFFF',
    text: '#374151',
    textHover: '#111827',
    icon: '#4B5563',
    iconHover: '#1F2937',
    border: '#E5E7EB',
    borderHover: '#D1D5DB',
    accent: '#10B981',
    shadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    shadowHover: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)'
  },
  blue: {
    background: '#FFFFFF',
    text: '#1E40AF',
    textHover: '#1E3A8A',
    icon: '#2563EB',
    iconHover: '#1D4ED8',
    border: '#BFDBFE',
    borderHover: '#93C5FD',
    accent: '#3B82F6',
    shadow: '0 1px 2px rgba(37, 99, 235, 0.05)',
    shadowHover: '0 1px 3px rgba(37, 99, 235, 0.1), 0 1px 2px rgba(37, 99, 235, 0.06)'
  },
  success: {
    background: '#FFFFFF',
    text: '#065F46',
    textHover: '#064E3B',
    icon: '#059669',
    iconHover: '#047857',
    border: '#A7F3D0',
    borderHover: '#6EE7B7',
    accent: '#10B981',
    shadow: '0 1px 2px rgba(16, 185, 129, 0.05)',
    shadowHover: '0 1px 3px rgba(16, 185, 129, 0.1), 0 1px 2px rgba(16, 185, 129, 0.06)'
  }
};

const SaveButton: React.FC<SaveButtonProps> = ({ 
  onClick, 
  isLoading = false, 
  variant = 'default',
  className = '',
  style = {}
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const colors = variants[variant];

  const buttonStyle: CSSProperties = {
    backgroundColor: colors.background,
    border: `1px solid ${isHovered ? colors.borderHover : colors.border}`,
    boxShadow: isHovered ? colors.shadowHover : colors.shadow,
    transition: 'all 200ms ease-in-out',
    ...style
  };

  const iconStyle: CSSProperties = {
    color: isHovered ? colors.iconHover : colors.icon,
    transition: 'color 200ms ease-in-out'
  };

  const textStyle: CSSProperties = {
    color: isHovered ? colors.textHover : colors.text,
    transition: 'color 200ms ease-in-out'
  };

  const underlineStyle: CSSProperties = {
    backgroundColor: colors.accent,
    transform: isHovered ? 'scaleX(1)' : 'scaleX(0)',
    transition: 'transform 200ms ease-in-out',
    transformOrigin: 'left'
  };

  return (
    <button 
      onClick={onClick}
      disabled={isLoading}
      className={`relative px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      style={buttonStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      type="button"
      aria-label={isLoading ? 'Saving...' : 'Save'}
    >
      <Save 
        className="h-4 w-4"
        style={iconStyle}
        aria-hidden="true"
      />
      <span 
        className="text-sm font-medium"
        style={textStyle}
      >
        {isLoading ? 'Saving...' : 'Save'}
      </span>
      <div 
        className="absolute inset-x-0 h-[2px] bottom-0"
        style={underlineStyle}
        aria-hidden="true"
      />
    </button>
  );
};

export default SaveButton;