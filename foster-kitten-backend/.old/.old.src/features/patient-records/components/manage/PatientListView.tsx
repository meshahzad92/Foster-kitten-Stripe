/**
 * File: PatientListView.tsx
 * Path: src/features/patient-records/components/manage
 */

// src/features/patient-records/components/manage/PatientListView.tsx

import React, { useState } from 'react';
import { ViewIcon, LayoutGrid, List, AlertTriangle } from 'lucide-react';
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
  const [showSummary, setShowSummary] = useState(true);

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
    <div className="space-y-4">
      {/* Top controls row with filters and view toggles */}
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <FilterBar 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={filters}
          onFiltersChange={setFilters}
          sortConfig={sortConfig}
          onSortChange={setSortConfig}
        />
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSummary(!showSummary)}
            className="inline-flex items-center p-2 text-gray-600 bg-white rounded-md border border-gray-300 hover:bg-gray-50"
            title={showSummary ? "Hide summary" : "Show summary"}
          >
            <ViewIcon className="w-5 h-5" />
          </button>
          
          <div className="flex border border-gray-300 rounded-md overflow-hidden">
            <button
              onClick={() => setViewType('table')}
              className={`p-2 ${viewType === 'table' ? 'bg-gray-100 text-gray-800' : 'bg-white text-gray-600'}`}
              title="Table view"
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewType('card')}
              className={`p-2 ${viewType === 'card' ? 'bg-gray-100 text-gray-800' : 'bg-white text-gray-600'}`}
              title="Card view"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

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
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No patients match your filters</h3>
          <p className="mt-2 text-gray-600">Try adjusting your filters or search term to find what you're looking for.</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setFilters({
                status: [],
                ageRange: {},
                weightRange: {}
              });
            }}
            className="mt-4 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Empty state when no patients exist */}
      {patients.length === 0 && !hasActiveFilters && (
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No patients found</h3>
          <p className="mt-2 text-gray-600">Start by adding your first patient record.</p>
        </div>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {patients.map((patient) => (
              <PatientCard
                key={patient.id.valueOf()}
                patient={patient}
                onView={() => onViewPatient(patient.id)}
                onSelect={() => onSelectPatient(patient.id)}
                isSelected={selectedPatients.has(patient.id.valueOf())}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
};

export default PatientListView;