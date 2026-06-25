/**
 * File: SimpleNotesPopup.tsx
 * Path: src/components/common/ui
 */

import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, X } from 'lucide-react';
import type { SimpleNotesPopupProps } from '@/types/components/popup.types';

interface ExtendedSimpleNotesPopupProps extends SimpleNotesPopupProps {
  iconOnly?: boolean;
  // New prop to allow customizing the icon
  icon?: React.ReactNode;
}

const SimpleNotesPopup: React.FC<ExtendedSimpleNotesPopupProps> = ({ 
  value = '', 
  onChange, 
  label = "Notes", 
  placeholder = "Enter notes...",
  disabled = false,
  id,
  maxLength,
  required = false,
  onClose,
  showCharacterCount = false,
  className = '',
  textareaClassName = '',
  'aria-label': ariaLabel,
  iconOnly = false,
  icon
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (maxLength && newValue.length > maxLength) return;
    setLocalValue(newValue);
    onChange(newValue);
  }, [maxLength, onChange]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    onClose?.();
  }, [onClose]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleClose]);

  const uniqueId = id || `notes-${Math.random().toString(36).substring(7)}`;
  
  // Check if notes content exists
  const hasNotes = value && value.trim().length > 0;

  // Define icon styles based on content existence
  const iconColorClass = hasNotes ? 'text-blue-500' : 'text-gray-500';
  const iconBgClass = hasNotes ? 'bg-blue-50' : 'hover:bg-gray-100';
  
  // Icon with note indicator
  const renderIcon = () => (
    icon || <MessageSquare className={`h-4 w-4 ${iconColorClass}`} />
  );

  const triggerContent = iconOnly ? (
    <div className="relative">
      <button 
        className={`p-2 rounded-md ${iconBgClass} ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        disabled={disabled}
        aria-label={ariaLabel || `${hasNotes ? 'View' : 'Add'} ${label.toLowerCase()}`}
        onClick={() => !disabled && setIsOpen(true)}
        title={hasNotes ? `View ${label}` : `Add ${label}`}
      >
        {renderIcon()}
      </button>
      
      {/* Add a visible indicator when notes exist */}
      {hasNotes && (
        <span className="absolute -top-1 -right-1 h-3 w-3 bg-blue-500 rounded-full border border-white"></span>
      )}
    </div>
  ) : (
    <div 
      className={`relative group border rounded p-2 bg-white ${
        hasNotes ? 'border-blue-300 ring-1 ring-blue-200' : 'border-gray-300'
      } ${
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      } ${className}`.trim()}
      onClick={() => !disabled && setIsOpen(true)}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-disabled={disabled}
      aria-label={ariaLabel || `${hasNotes ? 'View' : 'Add'} ${label.toLowerCase()}`}
    >
      <div className="flex items-center space-x-2">
        <div className={`w-full truncate text-left ${hasNotes ? 'text-gray-800' : 'text-gray-500'}`}>
          {value || placeholder}
        </div>
        <div className={`flex-shrink-0 ${hasNotes ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-600'}`}>
          {renderIcon()}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {triggerContent}

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog"
          aria-labelledby={`${uniqueId}-title`}
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 
                id={`${uniqueId}-title`}
                className="text-lg font-semibold flex items-center gap-2"
              >
                <span className={iconColorClass}>{renderIcon()}</span> {label}
              </h3>
              <button 
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-4 flex-grow overflow-auto">
              <textarea
                id={uniqueId}
                value={localValue}
                onChange={handleChange}
                placeholder={placeholder}
                className={`w-full h-64 p-4 border rounded-md focus:ring-2 focus:ring-blue-500 
                  focus:border-transparent resize-none ${textareaClassName}`.trim()}
                maxLength={maxLength}
                required={required}
                aria-label={label}
                autoFocus
              />
              {showCharacterCount && maxLength && (
                <div className="mt-2 text-sm text-gray-500 text-right">
                  {localValue.length} / {maxLength}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t flex justify-end">
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 
                  transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default React.memo(SimpleNotesPopup);