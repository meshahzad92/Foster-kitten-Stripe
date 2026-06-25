/**
 * File: index.tsx
 * Path: src/components/common/forms/dropdown
 */

// src/components/common/forms/dropdown/index.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Check, UnfoldMore, Search } from '@mui/icons-material';
import { cn } from '../../../../utils/styles/cn';
import type { DropdownOption, DropdownProps } from './types';

const OptionButton: React.FC<{
  option: DropdownOption;
  isSelected: boolean;
  onClick: () => void;
}> = ({ option, isSelected, onClick }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2",
      isSelected && "bg-gray-50"
    )}
    role="option"
    aria-selected={isSelected}
  >
    <div className="w-4 flex-shrink-0">
      {isSelected && (
        <Check sx={{ fontSize: 16, color: '#10b981' }} />
      )}
    </div>
    <div className="flex-1 min-w-0">
      <div className="font-medium truncate">{option.label}</div>
      {option.description && (
        <div className="text-sm text-gray-500 truncate">
          {option.description}
        </div>
      )}
    </div>
  </button>
);

const Dropdown: React.FC<DropdownProps> = ({
  value,
  onChange,
  onBlur,
  options,
  label,
  placeholder = "Select an option",
  icon,
  error,
  disabled = false,
  required = false,
  className,
  buttonClassName, // New prop to customize the button styling separately
  searchable = false,
  loading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dropdownPosition, setDropdownPosition] = useState<'bottom' | 'top'>('bottom');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const filteredOptions = options.filter(option => 
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const selectedOption = options.find(option => option.value === value);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setIsOpen(false);
      if (onBlur) {
        onBlur();
      }
    }
  }, [onBlur]);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, searchable]);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const spaceBelow = windowHeight - buttonRect.bottom;
      const optionsHeight = Math.min(filteredOptions.length * 40, 240);
      
      if (spaceBelow < optionsHeight && buttonRect.top > optionsHeight) {
        setDropdownPosition('top');
      } else {
        setDropdownPosition('bottom');
      }
    }
  }, [isOpen, filteredOptions.length]);

  const handleOptionSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchTerm('');
    if (onBlur) {
      onBlur();
    }
  };

  return (
    <div className={cn("relative space-y-1", className)} ref={dropdownRef}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      </div>

      <button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={`${label}-button`}
        className={cn(
          "w-full flex justify-between items-center rounded-lg p-3 shadow-sm transition-all duration-200",
          disabled ? "bg-gray-50 text-gray-700" : "bg-white hover:bg-gray-50 focus:outline-none",
          !selectedOption && "text-gray-400",
          // Use buttonClassName if provided, otherwise fall back to default border styles
          buttonClassName || "border border-gray-300 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
        )}
      >
        <span className="text-left flex-1">
          {selectedOption?.label || placeholder}
        </span>
        <UnfoldMore sx={{ fontSize: 16, opacity: 0.5, ml: 1 }} />
      </button>

      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}

      {isOpen && (
        <div 
          className={cn(
            "absolute z-50 w-full bg-white border rounded-lg shadow-lg",
            dropdownPosition === 'bottom' ? "mt-1 top-full" : "bottom-full mb-1"
          )}
          role="listbox"
          aria-label={label}
          style={{
            maxHeight: '60vh',
            overflowY: 'auto',
            backgroundColor: 'white'  // Explicitly set the background color with inline style
          }}
        >
          {searchable && (
            <div className="p-2 border-b">
              <div className="relative">
                <Search sx={{ position: 'absolute', left: 8, top: 10, fontSize: 16, color: '#9ca3af' }} />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
                />
              </div>
            </div>
          )}
          
          <div 
            className="max-h-60 overflow-auto"
            role="listbox"
            aria-label={label}
          >
            {loading ? (
              <div className="p-4 text-center text-gray-500">Loading...</div>
            ) : filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No options found</div>
            ) : (
              filteredOptions.map((option) => (
                <OptionButton
                  key={option.value}
                  option={option}
                  isSelected={value === option.value}
                  onClick={() => handleOptionSelect(option.value)}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dropdown;