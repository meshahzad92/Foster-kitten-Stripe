# URI System Implementation Checklist

## 1. Domain Models & Types
- [X] **Create `domain/progress/uri/uri.types.ts`**
  - Define `UriEntry` extending `BaseEntry`
  - Define `UriSymptomType` enum/type
  - Define `UriSeverityScore` type (1-4)
  - Define `UriSymptomAssessment` interface
  - Add type guards and utility functions
  - Add `createEmptyUriEntry` factory function

- [X] **Create `domain/progress/uri/constants.ts`**
  - Define symptom severity descriptions
  - Define symptom details and scoring reference
  - Add helper functions for symptom labels/descriptions

- [X] **Update `domain/progress/index.ts`**
  - Add exports for URI types
  - Maintain backward compatibility with deprecated types

## 2. Storage Layer
- [X] **Create `api/interfaces/storage/IUriStorageAdapter.ts`**
  - Extend `IBaseEntryStorageAdapter<UriEntry>`
  - Define URI-specific methods

- [ X] **Create `api/adapters/storage/firestore/FirestoreUriAdapter.ts`**
  - Implement `IUriStorageAdapter` interface
  - Follow pattern from existing adapters
  - Include methods for querying by symptom types/scores

- [X ] **Create `infrastructure/firebase/mappers/UriStorageMapper.ts`**
  - Implement domain <-> Firestore conversion

## 3. Service Layer
- [ X] **Create `api/services/uri/UriService.ts`**
  - Extend `BaseService`
  - Implement `IEntryService` interface for URI entries
  - Include URI-specific analytics methods
  - Create singleton instance

- [ ] **Update `api/services/analytics/AnalyticsService.ts`**
  - Add URI metrics calculation
  - Add age-based analysis for URI severity

- [ ] **Update `api/index.ts`**
  - Export new URI service

## 4. UI Components 
- [ ] **Create `features/progress/components/UriEntryForm.tsx`**
  - Form for entering URI symptom assessments
  - Include date/time fields
  - Support notes and symptom selection

- [ ] **Create `features/progress/components/UriSymptomSelector.tsx`**
  - Component for selecting and scoring symptoms
  - Visual representation of severity levels
  - Support for notes per symptom

- [ ] **Create `features/progress/components/UriDisplay.tsx`**
  - Display component showing URI severity scores
  - Color-coded severity indicators
  - Summary view for entry lists

- [ ] **Create `features/progress/tabs/UriTab.tsx`**
  - Tab component for URI entries
  - Pattern matches existing tabs
  - Includes empty state and loading handlers

## 5. Feature Pages
- [ ] **Create `features/uri/UriTrackingPage.tsx`**
  - Main page for URI tracking
  - Follows pattern from Weight/Stool pages
  - Includes tutorial integration

- [ ] **Update `features/progress/ProgressPage.tsx`**
  - Add URI tab to tab navigation
  - Lazy-load URI components

## 6. Mappers & Utils
- [ ] **Create `features/progress/utils/uriMappers.ts`**
  - Functions for domain <-> UI conversion
  - Include validation and error handling

- [ ] **Create `features/progress/utils/UriUIMapper.ts`**
  - Implement full mapper class
  - Follow pattern from existing mappers

- [ ] **Update `features/progress/utils/typeUtils.ts`**
  - Add URI type guards and utilities

## 7. Hooks & State Management
- [ ] **Create `features/progress/hooks/useUriEntries.ts`**
  - Implement URI-specific hook
  - Follow pattern from existing hooks

- [ ] **Update existing hooks for URI support**
  - Add URI type to shared hooks

## 8. Analytics & Visualization
- [ ] **Create `features/analytics/components/UriAnalyticsSection.tsx`**
  - URI metrics visualization
  - Severity gauge and trend graphs

- [ ] **Create `features/analytics/components/UriSeverityGauge.tsx`**
  - Visual representation of severity scores

- [ ] **Create `features/analytics/components/SymptomHistoryChart.tsx`**
  - Track symptom progression over time

- [ ] **Add URI notification rules**
  - Implement severity-based notification rules
  - Add age-based risk assessment

## 9. Testing
- [ ] **Create unit tests for URI domain models**
- [ ] **Create unit tests for URI service**
- [ ] **Create component tests for URI UI components**

## 10. Documentation
- [ ] **Update API documentation**
- [ ] **Create user documentation for URI tracking**
- [ ] **Add tutorials for URI symptom tracking**

## Architecture Notes
- URI module follows same architectural patterns as Weight and Stool modules
- Clear separation between domain, storage, service, and UI layers
- Shared infrastructure and common components for consistency
- Use type guards and specialized mappers to maintain type safety
- Singleton service pattern with dependency injection for testing
- React component reuse with specific-purpose subcomponents

## Implementation Strategy
1. Start with domain models and types
2. Implement storage and service layers
3. Build core UI components 
4. Create tracking page and integration
5. Add analytics and visualization
6. Test and refine the entire feature