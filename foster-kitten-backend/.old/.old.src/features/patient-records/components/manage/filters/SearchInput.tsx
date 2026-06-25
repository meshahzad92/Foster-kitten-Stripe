/**
 * File: SearchInput.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/SearchInput.tsx

import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  debounceMs = 300
}) => {
  // Internal state to handle the input value
  const [inputValue, setInputValue] = useState(value);
  
  // Debounce timer reference
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Update internal state when external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Handle input changes with debounce
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    // Clear any existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // Set a new timer to update the parent after the debounce delay
    debounceTimerRef.current = setTimeout(() => {
      onChange(newValue);
    }, debounceMs);
  };

  // Clear the search
  const handleClear = () => {
    setInputValue('');
    onChange('');
  };

  // Clear the timer on component unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="relative w-full">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <Search className="w-4 h-4 text-gray-500" />
      </div>
      
      <input
        type="text"
        value={inputValue}
        onChange={handleChange}
        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        placeholder={placeholder}
      />
      
      {inputValue && (
        <button 
          className="absolute inset-y-0 right-0 flex items-center pr-3"
          onClick={handleClear}
          type="button"
          aria-label="Clear search"
        >
          <X className="w-4 h-4 text-gray-500 hover:text-gray-700" />
        </button>
      )}
    </div>
  );
};

export default SearchInput;