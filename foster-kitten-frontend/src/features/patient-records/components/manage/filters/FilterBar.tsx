/**
 * File: FilterBar.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/FilterBar.tsx

import React, { useState } from 'react';
import { Box, Button, Badge, Stack } from '@mui/material';
import { 
  FilterList as Filter, 
  ExpandMore as ChevronDown, 
  Sort as SortDesc 
} from '@mui/icons-material';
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
    <Stack 
      direction={{ xs: 'column', sm: 'row' }} 
      spacing={2} 
      sx={{ width: { xs: '100%', md: 'auto' } }}
    >
      {/* Search input */}
      <Box sx={{ flexGrow: 1 }}>
        <SearchInput 
          value={searchTerm} 
          onChange={onSearchChange} 
          placeholder="Search patients by name..." 
        />
      </Box>

      {/* Filter dropdown toggle */}
      <Box sx={{ position: 'relative' }}>
        <Badge 
          badgeContent={filterCount} 
          color="primary"
          sx={{
            '& .MuiBadge-badge': {
              bgcolor: '#7c3aed',
              color: 'white'
            }
          }}
        >
          <Button
            onClick={() => {
              setShowFilterMenu(!showFilterMenu);
              setShowSortMenu(false);
            }}
            variant="outlined"
            startIcon={<Filter />}
            endIcon={<ChevronDown />}
            sx={{
              borderColor: '#7c3aed',
              borderWidth: 2,
              color: '#7c3aed',
              '&:hover': {
                borderColor: '#6d28d9',
                borderWidth: 2,
                bgcolor: '#faf5ff'
              }
            }}
          >
            Filters
          </Button>
        </Badge>

        {/* Filter dropdown menu */}
        {showFilterMenu && (
          <FilterDropdown
            filters={filters}
            onChange={onFiltersChange}
            onClose={() => setShowFilterMenu(false)}
          />
        )}
      </Box>

      {/* Sort dropdown toggle */}
      <Box sx={{ position: 'relative' }}>
        <Button
          onClick={() => {
            setShowSortMenu(!showSortMenu);
            setShowFilterMenu(false);
          }}
          variant="outlined"
          startIcon={<SortDesc />}
          endIcon={<ChevronDown />}
          sx={{
            borderColor: '#7c3aed',
            borderWidth: 2,
            color: '#7c3aed',
            '&:hover': {
              borderColor: '#6d28d9',
              borderWidth: 2,
              bgcolor: '#faf5ff'
            }
          }}
        >
          Sort
        </Button>

        {/* Sort dropdown menu */}
        {showSortMenu && (
          <SortSelector
            sortConfig={sortConfig}
            onChange={onSortChange}
            onClose={() => setShowSortMenu(false)}
          />
        )}
      </Box>
    </Stack>
  );
};

export default FilterBar;