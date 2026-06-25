/**
 * File: PatientListView.tsx
 * Path: src/features/patient-records/components/manage
 */

// src/features/patient-records/components/manage/PatientListView.tsx

import React, { useState } from 'react';
import { 
  Box, 
  IconButton, 
  ToggleButton, 
  ToggleButtonGroup,
  Typography,
  Alert,
  Button,
  Stack,
  Paper
} from '@mui/material';
import { 
  Visibility as ViewIcon, 
  GridView as LayoutGrid, 
  List as ListIcon, 
  Warning as AlertTriangle 
} from '@mui/icons-material';
import FilterBar from '@/features/patient-records/components/manage/filters/FilterBar';
import ActiveFilters from '@/features/patient-records/components/manage/filters/ActiveFilters';
import BulkActions from '@/features/patient-records/components/manage/actions/BulkActions';
import PatientTable from '@/features/patient-records/components/manage/views/PatientTable';
import PatientCard from '@/features/patient-records/components/manage/views/PatientCard';
import PatientSummary from '@/features/patient-records/components/manage/summary/PatientSummary';
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { PatientFilter, SortConfig } from '@/features/patient-records/types/filters';

interface PatientListViewProps {
  patients: PatientProfile[];
  viewType: 'table' | 'card';
  setViewType: (type: 'table' | 'card') => void;
  onViewPatient: (patientId: PatientId) => void;
  onSelectPatient: (patientId: PatientId) => void;
  selectedPatients: Set<string>;
  clearSelection: () => void;
  deletePatients: (patientIds: PatientId[]) => Promise<void>;
  isDeleting: boolean;
  archivePatients: (patientIds: PatientId[]) => Promise<void>;
  isArchiving: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filters: PatientFilter;
  setFilters: (filters: PatientFilter) => void;
  sortConfig: SortConfig;
  setSortConfig: (config: SortConfig) => void;
}

const PatientListView: React.FC<PatientListViewProps> = ({
  patients,
  viewType,
  setViewType,
  onViewPatient,
  onSelectPatient,
  selectedPatients,
  clearSelection,
  deletePatients,
  isDeleting,
  archivePatients,
  isArchiving,
  searchTerm,
  setSearchTerm,
  filters,
  setFilters,
  sortConfig,
  setSortConfig
}) => {
  // Toggle for showing the summary panel
  const [showSummary, setShowSummary] = useState(false);

  // Determine if we have any active filters
  const hasActiveFilters = 
    filters.status.length > 0 || 
    filters.ageRange.min !== undefined || 
    filters.ageRange.max !== undefined || 
    filters.weightRange.min !== undefined || 
    filters.weightRange.max !== undefined ||
    searchTerm.length > 0;

  // Get selected patient IDs as an array of PatientId objects
  const selectedPatientIds = Array.from(selectedPatients).map(id => {
    const patient = patients.find(p => p.id.valueOf() === id);
    return patient?.id;
  }).filter(Boolean) as PatientId[];

  // Determine if we should show bulk actions
  const showBulkActions = selectedPatients.size > 0;

  return (
    <Stack spacing={3}>
      {/* Top controls row with filters and view toggles */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', md: 'row' }, 
        justifyContent: 'space-between', 
        gap: 2 
      }}>
        <FilterBar 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={filters}
          onFiltersChange={setFilters}
          sortConfig={sortConfig}
          onSortChange={setSortConfig}
        />
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            onClick={() => setShowSummary(!showSummary)}
            sx={{
              border: 2,
              borderColor: '#7c3aed',
              color: showSummary ? '#7c3aed' : 'text.secondary',
              bgcolor: showSummary ? '#f3e8ff' : 'white',
              '&:hover': {
                bgcolor: '#f3e8ff',
                borderColor: '#6d28d9'
              }
            }}
            title={showSummary ? "Hide summary" : "Show summary"}
          >
            <ViewIcon />
          </IconButton>
          
          <ToggleButtonGroup
            value={viewType}
            exclusive
            onChange={(event, newView) => {
              if (newView !== null) {
                setViewType(newView);
              }
            }}
            size="small"
            sx={{
              bgcolor: 'white',
              '& .MuiToggleButton-root': {
                border: 2,
                borderColor: '#7c3aed',
                color: 'text.secondary',
                '&.Mui-selected': {
                  bgcolor: '#f3e8ff',
                  color: '#7c3aed',
                  borderColor: '#7c3aed',
                  '&:hover': {
                    bgcolor: '#ede9fe'
                  }
                },
                '&:hover': {
                  bgcolor: '#faf5ff'
                }
              }
            }}
          >
            <ToggleButton value="table" title="Table view">
              <ListIcon />
            </ToggleButton>
            <ToggleButton value="card" title="Card view">
              <LayoutGrid />
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Summary panel - conditionally rendered */}
      {showSummary && (
        <PatientSummary patients={patients} />
      )}

      {/* Active filters display */}
      {hasActiveFilters && (
        <ActiveFilters 
          filters={filters} 
          onRemoveFilter={(filterKey, value) => {
            if (filterKey === 'search') {
              setSearchTerm('');
            } else if (filterKey === 'status') {
              setFilters({
                ...filters,
                status: filters.status.filter(s => s !== value)
              });
            } else if (filterKey === 'ageMin') {
              setFilters({
                ...filters,
                ageRange: { ...filters.ageRange, min: undefined }
              });
            } else if (filterKey === 'ageMax') {
              setFilters({
                ...filters,
                ageRange: { ...filters.ageRange, max: undefined }
              });
            } else if (filterKey === 'weightMin') {
              setFilters({
                ...filters,
                weightRange: { ...filters.weightRange, min: undefined }
              });
            } else if (filterKey === 'weightMax') {
              setFilters({
                ...filters,
                weightRange: { ...filters.weightRange, max: undefined }
              });
            }
          }}
          searchTerm={searchTerm}
          onClearAll={() => {
            setSearchTerm('');
            setFilters({
              status: [],
              ageRange: {},
              weightRange: {}
            });
          }}
        />
      )}

      {/* Bulk actions bar - conditionally rendered */}
      {showBulkActions && (
        <BulkActions
          selectedCount={selectedPatients.size}
          onClearSelection={clearSelection}
          onDeleteSelected={() => deletePatients(selectedPatientIds)}
          onArchiveSelected={() => archivePatients(selectedPatientIds)}
          isDeleting={isDeleting}
          isArchiving={isArchiving}
        />
      )}
      
      {/* Empty state */}
      {patients.length === 0 && hasActiveFilters && (
        <Paper 
          sx={{ 
            p: 6, 
            textAlign: 'center',
            bgcolor: '#faf5ff',
            border: 2,
            borderColor: '#e9d5ff',
            borderRadius: 2
          }}
        >
          <AlertTriangle sx={{ fontSize: 48, color: '#f59e0b', mb: 2 }} />
          <Typography variant="h6" sx={{ color: 'text.primary', mb: 1 }}>
            No patients match your filters
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            Try adjusting your filters or search term to find what you're looking for.
          </Typography>
          <Button
            onClick={() => {
              setSearchTerm('');
              setFilters({
                status: [],
                ageRange: {},
                weightRange: {}
              });
            }}
            variant="outlined"
            sx={{
              borderColor: '#7c3aed',
              color: '#7c3aed',
              '&:hover': {
                borderColor: '#6d28d9',
                bgcolor: '#faf5ff'
              }
            }}
          >
            Clear all filters
          </Button>
        </Paper>
      )}

      {/* Empty state when no patients exist */}
      {patients.length === 0 && !hasActiveFilters && (
        <Paper 
          sx={{ 
            p: 6, 
            textAlign: 'center',
            bgcolor: '#faf5ff',
            border: 2,
            borderColor: '#e9d5ff',
            borderRadius: 2
          }}
        >
          <AlertTriangle sx={{ fontSize: 48, color: '#f59e0b', mb: 2 }} />
          <Typography variant="h6" sx={{ color: 'text.primary', mb: 1 }}>
            No patients found
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Start by adding your first patient record.
          </Typography>
        </Paper>
      )}

      {/* Patient list - conditionally rendered based on view type */}
      {patients.length > 0 && (
        viewType === 'table' ? (
          <PatientTable 
            patients={patients}
            onViewPatient={onViewPatient}
            onSelectPatient={onSelectPatient}
            selectedPatients={selectedPatients}
            sortConfig={sortConfig}
            onSortChange={setSortConfig}
          />
        ) : (
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
              xl: 'repeat(4, 1fr)'
            },
            gap: 2
          }}>
            {patients.map((patient) => (
              <PatientCard
                key={patient.id.valueOf()}
                patient={patient}
                onView={() => onViewPatient(patient.id)}
                onSelect={() => onSelectPatient(patient.id)}
                isSelected={selectedPatients.has(patient.id.valueOf())}
              />
            ))}
          </Box>
        )
      )}
    </Stack>
  );
};

export default PatientListView;