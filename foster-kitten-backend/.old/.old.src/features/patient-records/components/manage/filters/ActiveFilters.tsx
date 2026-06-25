/**
 * File: ActiveFilters.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/ActiveFilters.tsx

import React from 'react';
import { X } from 'lucide-react';
import type { PatientFilter } from '@/features/patient-records/types/filters';

interface ActiveFiltersProps {
  filters: PatientFilter;
  searchTerm: string;
  onRemoveFilter: (filterKey: string, value?: string) => void;
  onClearAll: () => void;
}

const ActiveFilters: React.FC<ActiveFiltersProps> = ({
  filters,
  searchTerm,
  onRemoveFilter,
  onClearAll
}) => {
  // Helper to format weight values
  const formatWeight = (value: number | undefined) => {
    return value !== undefined ? `${value} oz` : '';
  };

  // Helper to format age values (display weeks for better readability)
  const formatAge = (days: number | undefined) => {
    if (days === undefined) return '';
    
    if (days < 7) {
      return `${days} days`;
    } else {
      const weeks = Math.floor(days / 7);
      const remainingDays = days % 7;
      
      if (remainingDays === 0) {
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
      } else {
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}, ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'}`;
      }
    }
  };

  // Count total active filters
  const activeFilterCount = 
    (searchTerm ? 1 : 0) + 
    filters.status.length +
    (filters.ageRange.min !== undefined ? 1 : 0) +
    (filters.ageRange.max !== undefined ? 1 : 0) +
    (filters.weightRange.min !== undefined ? 1 : 0) +
    (filters.weightRange.max !== undefined ? 1 : 0);

  if (activeFilterCount === 0) {
    return null;
  }

  return (
    <div className="bg-gray-50 px-4 py-3 rounded-md border border-gray-200">
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm font-medium text-gray-700">Active filters:</span>
        
        {/* Search filter */}
        {searchTerm && (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-white border border-gray-300 text-gray-700">
            Search: {searchTerm}
            <button
              onClick={() => onRemoveFilter('search')}
              className="ml-1 text-gray-500 hover:text-gray-700"
              aria-label="Remove search filter"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
        
        {/* Status filters */}
        {filters.status.map((status) => (
          <span 
            key={`status-${status}`}
            className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-white border border-gray-300 text-gray-700"
          >
            Status: <span className="capitalize ml-1">{status}</span>
            <button
              onClick={() => onRemoveFilter('status', status)}
              className="ml-1 text-gray-500 hover:text-gray-700"
              aria-label={`Remove ${status} filter`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        
        {/* Age range filters */}
        {filters.ageRange.min !== undefined && (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-white border border-gray-300 text-gray-700">
            Min age: {formatAge(filters.ageRange.min)}
            <button
              onClick={() => onRemoveFilter('ageMin')}
              className="ml-1 text-gray-500 hover:text-gray-700"
              aria-label="Remove minimum age filter"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
        
        {filters.ageRange.max !== undefined && (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-white border border-gray-300 text-gray-700">
            Max age: {formatAge(filters.ageRange.max)}
            <button
              onClick={() => onRemoveFilter('ageMax')}
              className="ml-1 text-gray-500 hover:text-gray-700"
              aria-label="Remove maximum age filter"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
        
        {/* Weight range filters */}
        {filters.weightRange.min !== undefined && (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-white border border-gray-300 text-gray-700">
            Min weight: {formatWeight(filters.weightRange.min)}
            <button
              onClick={() => onRemoveFilter('weightMin')}
              className="ml-1 text-gray-500 hover:text-gray-700"
              aria-label="Remove minimum weight filter"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
        
        {filters.weightRange.max !== undefined && (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-white border border-gray-300 text-gray-700">
            Max weight: {formatWeight(filters.weightRange.max)}
            <button
              onClick={() => onRemoveFilter('weightMax')}
              className="ml-1 text-gray-500 hover:text-gray-700"
              aria-label="Remove maximum weight filter"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
        
        {/* Clear all button */}
        <button
          onClick={onClearAll}
          className="ml-auto text-sm text-emerald-600 hover:text-emerald-800 font-medium"
        >
          Clear all
        </button>
      </div>
    </div>
  );
};

export default ActiveFilters;