

├── features/
│   ├── common/                            # Shared components, hooks, and utilities across features
│   │   ├── components/
│   │   │   ├── entryForms/
│   │   │   │   ├── BaseEntryForm.tsx      # Foundation for all entry forms
│   │   │   │   ├── DateTimeFields.tsx     # Common date/time selector
│   │   │   │   └── EnhancedEntryForm.tsx  # Advanced form wrapper with validation
│   │   │   ├── display/
│   │   │   │   ├── EntrySummary.tsx       # Generic entry summary display
│   │   │   │   └── EntryList.tsx          # Generic list for entries
│   │   │   ├── navigation/
│   │   │   │   ├── BaseProgressTab.tsx    # Base tab functionality
│   │   │   │   ├── EntryControls.tsx      # Controls for entry management
│   │   │   │   └── TabNavigation.tsx      # Navigation between tabs
│   │   │   └── ui/
│   │   │       ├── BasicCardComponents.tsx
│   │   │       └── ProgressTabWrapper.tsx
│   │   ├── hooks/
│   │   │   ├── createEntriesHook.ts       # Factory for creating entry hooks
│   │   │   ├── useEntryExpansion.ts       # Expansion state management
│   │   │   ├── useEntryForm.ts            # Form state management
│   │   │   ├── usePatients.ts             # Patient data access
│   │   │   └── useServiceInitialization.ts
│   │   ├── types/
│   │   │   ├── baseEntry.ts               # Shared type definitions
│   │   │   └── progressTypes.ts           # Common type interfaces
│   │   └── utils/
│   │       ├── dateUtils.ts               # Date manipulation utilities
│   │       ├── entryUtils.ts              # Common entry manipulation
│   │       ├── entryValidation.ts         # Shared validation logic
│   │       ├── serviceResponseUtils.ts    # Common API response handlers
│   │       └── tabUtils.ts                # Tab management utilities
│   │
│   ├── progress/                          # Container for the progress tracking feature
│   │   ├── ProgressPage.tsx               # Main container for all three tabs
│   │   └── tutorial/
│   │       └── progressTutorialData.tsx   # Tutorial content for progress features
│   │
│   ├── weight/                            # Weight tracking feature (complete module)
│   │   ├── components/
│   │   │   ├── GrowthEntryForm.tsx        # Weight-specific entry form
│   │   │   ├── WeightDisplay.tsx          # Weight-specific display
│   │   │   ├── WeightEntryFields.tsx      # Weight-specific form fields
│   │   │   └── WeightTabWrapper.tsx       # Weight-specific tab wrapper
│   │   ├── hooks/
│   │   │   └── useWeightEntries.ts        # Weight-specific data hooks
│   │   ├── pages/
│   │   │   └── WeightPage.tsx             # Weight tab content
│   │   ├── tabs/
│   │   │   └── GrowthTab.tsx              # Weight tab implementation
│   │   ├── types/
│   │   │   └── weight.ts                  # Weight-specific types
│   │   ├── utils/
│   │   │   ├── weightMappers.ts           # Weight-specific data mapping
│   │   │   └── WeightUIMapper.ts          # Weight-specific UI mapping
│   │   ├── constants/
│   │   │   └── weight.ts                  # Weight-specific constants
│   │   └── WeightTrackingPage.tsx         # Standalone weight tracking page
│   │
│   ├── stool/                             # Stool tracking feature (complete module)
│   │   ├── components/
│   │   │   ├── StoolDisplay.tsx           # Stool-specific display
│   │   │   ├── StoolEntryFields.tsx       # Stool-specific form fields
│   │   │   ├── StoolEntryForm.tsx         # Stool-specific entry form
│   │   │   └── StoolTabWrapper.tsx        # Stool-specific tab wrapper
│   │   ├── hooks/
│   │   │   └── useStoolEntries.ts         # Stool-specific data hooks
│   │   ├── pages/
│   │   │   └── StoolPage.tsx              # Stool tab content
│   │   ├── tabs/
│   │   │   └── StoolTab.tsx               # Stool tab implementation
│   │   ├── types/
│   │   │   └── stool.ts                   # Stool-specific types
│   │   ├── utils/
│   │   │   ├── stoolMappers.ts            # Stool-specific data mapping
│   │   │   └── StoolUIMapper.ts           # Stool-specific UI mapping
│   │   ├── constants/
│   │   │   └── stool.ts                   # Stool-specific constants
│   │   └── StoolTrackingPage.tsx          # Standalone stool tracking page
│   │
│   └── uri/                               # URI tracking feature (complete module)
│       ├── components/
│       │   ├── UriDisplay.tsx             # URI-specific display
│       │   ├── UriEntryForm.tsx           # URI-specific entry form
│       │   └── UriSymptomSelector.tsx     # URI-specific component
│       ├── hooks/
│       │   └── useUriEntries.ts           # URI-specific data hooks
│       ├── pages/
│       │   └── UriPage.tsx                # URI tab content
│       ├── tabs/
│       │   └── UriTab.tsx                 # URI tab implementation
│       ├── types/
│       │   └── uri.ts                     # URI-specific types
│       ├── utils/
│       │   ├── uriMappers.ts              # URI-specific data mapping
│       │   ├── UriUIMapper.ts             # URI-specific UI mapping
│       │   └── uriUtils.ts                # URI-specific utilities
│       ├── constants/
│       │   └── uri.ts                     # URI-specific constants
│       └── UriTrackingPage.tsx            # Standalone URI tracking page