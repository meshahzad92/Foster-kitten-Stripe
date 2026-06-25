# Implementation Checklist: Components for Manage Patients Page

## Page Components

- [ ] **`ManagePatientsPage.tsx`** - `/features/patient-records/pages/ManagePatientsPage.tsx`  
  Main container component handling page layout, state management, and data fetching.

- [ ] **`PatientListView.tsx`** - `/features/patient-records/components/manage/PatientListView.tsx`  
  Container for patient list display, handles view switching between table and card views.

## Filter and Control Components

- [ ] **`FilterBar.tsx`** - `/features/patient-records/components/manage/filters/FilterBar.tsx`  
  Top-level filter control container with search and filter toggles.

- [ ] **`SearchInput.tsx`** - `/features/patient-records/components/manage/filters/SearchInput.tsx`  
  Patient name search component with debounced input.

- [ ] **`FilterDropdown.tsx`** - `/features/patient-records/components/manage/filters/FilterDropdown.tsx`  
  Reusable dropdown for various filter types (status, age, weight).

- [ ] **`ActiveFilters.tsx`** - `/features/patient-records/components/manage/filters/ActiveFilters.tsx`  
  Shows currently applied filters with ability to remove individual filters.

- [ ] **`SortSelector.tsx`** - `/features/patient-records/components/manage/filters/SortSelector.tsx`  
  Controls for selecting sort criteria and direction.

## Display Components

- [ ] **`PatientTable.tsx`** - `/features/patient-records/components/manage/views/PatientTable.tsx`  
  Tabular patient display with sortable columns and row actions.

- [ ] **`PatientCard.tsx`** - `/features/patient-records/components/manage/views/PatientCard.tsx`  
  Card-based patient display with photo and key information.

- [ ] **`PatientRow.tsx`** - `/features/patient-records/components/manage/views/PatientRow.tsx`  
  Individual row component for the patient table with hover actions.

- [ ] **`PatientStatusBadge.tsx`** - `/features/patient-records/components/common/PatientStatusBadge.tsx`  
  Visual indicator for patient status (active, completed, archived).

## Action Components

- [ ] **`ActionMenu.tsx`** - `/features/patient-records/components/manage/actions/ActionMenu.tsx`  
  Dropdown menu with actions for individual patients.

- [ ] **`BulkActions.tsx`** - `/features/patient-records/components/manage/actions/BulkActions.tsx`  
  Controls for performing actions on multiple selected patients.

- [ ] **`DeleteConfirmDialog.tsx`** - `/features/patient-records/components/manage/actions/DeleteConfirmDialog.tsx`  
  Modal dialog for confirming patient deletion with warning.

## Summary Components

- [ ] **`PatientSummary.tsx`** - `/features/patient-records/components/manage/summary/PatientSummary.tsx`  
  Dashboard showing patient count by status and other key metrics.

- [ ] **`AgeDistribution.tsx`** - `/features/patient-records/components/manage/summary/AgeDistribution.tsx`  
  Visualization of patients by age group.

## Hooks and Utilities

- [ ] **`useManagePatients.ts`** - `/features/patient-records/hooks/useManagePatients.ts`  
  Core hook for patient data fetching, filtering, and actions.

- [ ] **`usePatientFilters.ts`** - `/features/patient-records/hooks/usePatientFilters.ts`  
  Logic for applying and managing filter criteria.

- [ ] **`usePatientSort.ts`** - `/features/patient-records/hooks/usePatientSort.ts`  
  Sorting logic for different patient attributes.

- [ ] **`usePatientSelection.ts`** - `/features/patient-records/hooks/usePatientSelection.ts`  
  Manages multi-select functionality for bulk actions.

- [ ] **`patientFilterUtils.ts`** - `/features/patient-records/utils/patientFilterUtils.ts`  
  Utility functions for filtering patient data.