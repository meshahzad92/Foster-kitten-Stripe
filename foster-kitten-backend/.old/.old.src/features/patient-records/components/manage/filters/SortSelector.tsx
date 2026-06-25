/**
 * File: SortSelector.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/SortSelector.tsx

import React, { useEffect, useRef } from 'react';
import { ArrowDownAZ, ArrowUpAZ, ArrowDownUp, Check } from 'lucide-react';
import type { SortConfig } from '@/features/patient-records/types/filters';

interface SortSelectorProps {
  sortConfig: SortConfig;
  onChange: (config: SortConfig) => void;
  onClose: () => void;
}

const SortSelector: React.FC<SortSelectorProps> = ({
  sortConfig,
  onChange,
  onClose
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle clicking outside to close the dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  // Sort options
  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'dateOfBirth', label: 'Age' },
    { value: 'intake.date', label: 'Intake Date' },
    { value: 'status', label: 'Status' },
    { value: 'weight', label: 'Weight' },
    { value: 'updatedAt', label: 'Last Updated' }
  ];

  // Handler for changing sort field
  const handleSortFieldChange = (field: string) => {
    onChange({
      field,
      direction: sortConfig.field === field 
        ? (sortConfig.direction === 'asc' ? 'desc' : 'asc') 
        : 'asc'
    });
  };

  // Get sort direction icon
  const getSortDirectionIcon = (direction: 'asc' | 'desc') => {
    return direction === 'asc' 
      ? <ArrowUpAZ className="w-4 h-4" /> 
      : <ArrowDownAZ className="w-4 h-4" />;
  };

  return (
    <div 
      ref={dropdownRef} 
      className="absolute z-40 top-full mt-2 right-0 w-60 bg-white border border-gray-200 rounded-md shadow-lg p-2"
    >
      <div className="text-sm font-medium text-gray-700 px-2 py-1 mb-1">
        Sort by
      </div>
      
      <div className="space-y-1">
        {sortOptions.map((option) => (
          <button
            key={option.value}
            className={`flex justify-between items-center w-full px-2 py-1.5 text-left text-sm rounded-md ${
              sortConfig.field === option.value ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-gray-50'
            }`}
            onClick={() => handleSortFieldChange(option.value)}
          >
            <span className="flex items-center">
              {sortConfig.field === option.value && (
                <Check className="w-4 h-4 mr-1 text-emerald-600" />
              )}
              {option.label}
            </span>
            {sortConfig.field === option.value && (
              getSortDirectionIcon(sortConfig.direction)
            )}
          </button>
        ))}
      </div>
      
      <div className="border-t border-gray-200 mt-2 pt-2">
        <div className="text-xs text-gray-500 mb-1 px-2">Direction</div>
        <div className="flex">
          <button
            className={`flex items-center justify-center w-1/2 px-2 py-1.5 text-sm rounded-md ${
              sortConfig.direction === 'asc' ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-gray-50'
            }`}
            onClick={() => onChange({ ...sortConfig, direction: 'asc' })}
          >
            <ArrowUpAZ className="w-4 h-4 mr-1" />
            Ascending
          </button>
          <button
            className={`flex items-center justify-center w-1/2 px-2 py-1.5 text-sm rounded-md ${
              sortConfig.direction === 'desc' ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-gray-50'
            }`}
            onClick={() => onChange({ ...sortConfig, direction: 'desc' })}
          >
            <ArrowDownAZ className="w-4 h-4 mr-1" />
            Descending
          </button>
        </div>
      </div>
    </div>
  );
};

export default SortSelector;