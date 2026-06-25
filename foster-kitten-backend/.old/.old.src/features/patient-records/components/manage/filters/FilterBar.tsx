/**
 * File: FilterBar.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/FilterBar.tsx

import React, { useState } from 'react';
import { Filter, ChevronDown, SortDesc } from 'lucide-react';
import SearchInput from '@/features/patient-records/components/manage/filters/SearchInput';
import FilterDropdown from '@/features/patient-records/components/manage/filters/FilterDropdown';
import SortSelector from '@/features/patient-records/components/manage/filters/SortSelector';
import type { PatientFilter, SortConfig } from '@/features/patient-records/types/filters';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  filters: PatientFilter;
  onFiltersChange: (filters: PatientFilter) => void;
  sortConfig: SortConfig;
  onSortChange: (config: SortConfig) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  filters,
  onFiltersChange,
  sortConfig,
  onSortChange
}) => {
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Get the count of active filters
  const filterCount = 
    filters.status.length + 
    (filters.ageRange.min !== undefined ? 1 : 0) +
    (filters.ageRange.max !== undefined ? 1 : 0) +
    (filters.weightRange.min !== undefined ? 1 : 0) +
    (filters.weightRange.max !== undefined ? 1 : 0);

  return (
    <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
      {/* Search input */}
      <div className="flex-grow">
        <SearchInput 
          value={searchTerm} 
          onChange={onSearchChange} 
          placeholder="Search patients by name..." 
        />
      </div>

      {/* Filter dropdown toggle */}
      <div className="relative">
        <button
          onClick={() => {
            setShowFilterMenu(!showFilterMenu);
            setShowSortMenu(false);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          <Filter className="w-4 h-4" />
          <span>Filters</span>
          {filterCount > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-emerald-500 rounded-full">
              {filterCount}
            </span>
          )}
          <ChevronDown className="w-4 h-4" />
        </button>

        {/* Filter dropdown menu */}
        {showFilterMenu && (
          <FilterDropdown
            filters={filters}
            onChange={onFiltersChange}
            onClose={() => setShowFilterMenu(false)}
          />
        )}
      </div>

      {/* Sort dropdown toggle */}
      <div className="relative">
        <button
          onClick={() => {
            setShowSortMenu(!showSortMenu);
            setShowFilterMenu(false);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          <SortDesc className="w-4 h-4" />
          <span>Sort</span>
          <ChevronDown className="w-4 h-4" />
        </button>

        {/* Sort dropdown menu */}
        {showSortMenu && (
          <SortSelector
            sortConfig={sortConfig}
            onChange={onSortChange}
            onClose={() => setShowSortMenu(false)}
          />
        )}
      </div>
    </div>
  );
};

export default FilterBar;