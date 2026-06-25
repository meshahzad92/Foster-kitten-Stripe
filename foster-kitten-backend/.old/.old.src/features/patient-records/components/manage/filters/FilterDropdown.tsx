/**
 * File: FilterDropdown.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/FilterDropdown.tsx

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { PatientFilter } from '@/features/patient-records/types/filters';

interface FilterDropdownProps {
  filters: PatientFilter;
  onChange: (filters: PatientFilter) => void;
  onClose: () => void;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  filters,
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

  // Status filter handlers
  const handleStatusChange = (status: string) => {
    const newStatuses = [...filters.status];
    
    if (newStatuses.includes(status)) {
      // Remove the status if it's already selected
      onChange({
        ...filters,
        status: newStatuses.filter(s => s !== status)
      });
    } else {
      // Add the status if it's not already selected
      onChange({
        ...filters,
        status: [...newStatuses, status]
      });
    }
  };

  // Age range filter handlers
  const handleAgeMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseInt(e.target.value) : undefined;
    onChange({
      ...filters,
      ageRange: {
        ...filters.ageRange,
        min: value
      }
    });
  };

  const handleAgeMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseInt(e.target.value) : undefined;
    onChange({
      ...filters,
      ageRange: {
        ...filters.ageRange,
        max: value
      }
    });
  };

  // Weight range filter handlers
  const handleWeightMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    onChange({
      ...filters,
      weightRange: {
        ...filters.weightRange,
        min: value
      }
    });
  };

  const handleWeightMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    onChange({
      ...filters,
      weightRange: {
        ...filters.weightRange,
        max: value
      }
    });
  };

  // Reset all filters
  const handleResetFilters = () => {
    onChange({
      status: [],
      ageRange: {},
      weightRange: {}
    });
  };

  return (
    <div 
      ref={dropdownRef} 
      className="absolute z-40 top-full mt-2 right-0 w-72 bg-white border border-gray-200 rounded-md shadow-lg p-4"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">Filters</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Status filter section */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Status</h4>
        <div className="space-y-2">
          {['active', 'completed', 'archived'].map((status) => (
            <div key={status} className="flex items-center">
              <input
                type="checkbox"
                id={`status-${status}`}
                checked={filters.status.includes(status)}
                onChange={() => handleStatusChange(status)}
                className="h-4 w-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
              />
              <label htmlFor={`status-${status}`} className="ml-2 text-sm text-gray-700 capitalize">
                {status}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Age range filter section */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Age (in days)</h4>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="age-min" className="block text-xs text-gray-500">
              Min
            </label>
            <input
              type="number"
              id="age-min"
              value={filters.ageRange.min ?? ''}
              onChange={handleAgeMinChange}
              min="0"
              className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
              placeholder="Min age"
            />
          </div>
          <div>
            <label htmlFor="age-max" className="block text-xs text-gray-500">
              Max
            </label>
            <input
              type="number"
              id="age-max"
              value={filters.ageRange.max ?? ''}
              onChange={handleAgeMaxChange}
              min="0"
              className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
              placeholder="Max age"
            />
          </div>
        </div>
      </div>

      {/* Weight range filter section */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Weight (in oz)</h4>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="weight-min" className="block text-xs text-gray-500">
              Min
            </label>
            <input
              type="number"
              id="weight-min"
              value={filters.weightRange.min ?? ''}
              onChange={handleWeightMinChange}
              min="0"
              step="0.1"
              className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
              placeholder="Min weight"
            />
          </div>
          <div>
            <label htmlFor="weight-max" className="block text-xs text-gray-500">
              Max
            </label>
            <input
              type="number"
              id="weight-max"
              value={filters.weightRange.max ?? ''}
              onChange={handleWeightMaxChange}
              min="0"
              step="0.1"
              className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
              placeholder="Max weight"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-2 border-t border-gray-200">
        <button
          onClick={handleResetFilters}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          Reset all
        </button>
        <button
          onClick={onClose}
          className="text-sm bg-emerald-600 text-white px-3 py-1 rounded-md hover:bg-emerald-700"
        >
          Apply
        </button>
      </div>
    </div>
  );
};

export default FilterDropdown;