/Users/danielwenger/Projects/foster-kitten/src/documents/projects/base-hook-factory.md

Current code includes:

Domain-specific hooks (useWeightEntries and useStoolEntries)
UI state hooks (useEntryExpansion)
Data fetching hooks (usePatients)

Current architecture is on the right track, but there's still some duplication between useWeightEntries and useStoolEntries, and the form component handles quite a bit of state logic.

Recommendation
1. Create a Base Hook Factory

Create a higher-order hook generator that both domain-specific hooks can use:
// src/features/progress/hooks/createEntriesHook.ts
export function createEntriesHook<EntryType, ServiceType>(
  service: ServiceType,
  entryType: 'weight' | 'stool'
) {
  return (userId: string | undefined, patientId: string | undefined) => {
    const [entries, setEntries] = useState<EntryType[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    
    // Implementation of the shared logic
    const loadEntries = useCallback(async () => {
      // ... existing implementation from useWeightEntries or useStoolEntries
    }, [userId, patientId, service]);

    const addEntry = useCallback(async (entry: EntryType) => {
      // ... existing implementation
    }, [userId, patientId, service]);

    // ... Other methods

    return {
      entries,
      setEntries,
      isLoading,
      error,
      addEntry,
      updateEntry,
      deleteEntry,
      clearError,
      reloadEntries: loadEntries
    };
  };
}

Then refactor your existing hooks to use this factory:
// src/features/weight/hooks/useWeightEntries.ts
import { createEntriesHook } from '@/features/progress/hooks/createEntriesHook';
import type { GrowthEntryUI } from '@/types/core/progress';
import { weightService } from '@/api/services/weight/WeightService';

export const useWeightEntries = createEntriesHook
  GrowthEntryUI, 
  typeof weightService
>(weightService, 'weight');

export default useWeightEntries;

// src/features/stool/hooks/useStoolEntries.ts
import { createEntriesHook } from '@/features/progress/hooks/createEntriesHook';
import type { StoolEntryUI } from '@/types/core/progress';
import { stoolService } from '@/api/services/stool/StoolService';

export const useStoolEntries = createEntriesHook
  StoolEntryUI, 
  typeof stoolService
>(stoolService, 'stool');

export default useStoolEntries;

2. Extract Form State Logic
The EnhancedEntryForm component handles a lot of state management. Consider extracting this into a custom hook:
// src/features/progress/hooks/useEntryForm.ts
export function useEntryForm<T extends ProgressEntryUI>(
  entry: T,
  onUpdate: (updates: Partial<T>) => void,
  onDelete: () => void,
  options?: {
    isEditing?: boolean;
    onStartEdit?: () => void;
    isExpanded?: boolean;
    setExpanded?: (expanded: boolean) => void;
  }
) {
  // Extract state management from EnhancedEntryForm
  // ...
  
  return {
    localEntry,
    isEditing,
    isExpanded,
    validationError,
    showDeleteDialog,
    setShowDeleteDialog,
    setIsExpanded,
    handleEdit,
    handleDone,
    handleExpandToggle,
    handleChildUpdates,
    // ...
  };
}

3. Create Service Initialization Hook
Both WeightTrackingPage and StoolTrackingPage handle service initialization. Extract this logic:
// src/features/progress/hooks/useServiceInitialization.ts
export function useServiceInitialization(
  service: { initialize: () => Promise<void> }
) {
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<Error | null>(null);

  useEffect(() => {
    const initializeService = async () => {
      try {
        await service.initialize();
        setIsInitializing(false);
      } catch (error) {
        console.error(`Failed to initialize service:`, error);
        setInitError(error instanceof Error ? error : new Error('Service initialization failed'));
        setIsInitializing(false);
      }
    };
    initializeService();
  }, [service]);

  return { isInitializing, initError };
}

4. Move Common Components to Shared Library
Keep shared components like EnhancedEntryForm in a common location but allow each module to extend it if needed through composition or higher-order components:
// src/features/weight/components/WeightEntryFormContainer.tsx
import { EnhancedEntryForm } from '@/features/progress/components/EnhancedEntryForm';
import WeightEntryForm from './WeightEntryForm';
import type { GrowthEntryUI } from '@/types/core/progress';

const WeightEntryFormContainer = (props) => {
  // Any weight-specific logic
  // ...
  
  return (
    <EnhancedEntryForm {...props}>
      {(isEditing) => (
        <WeightEntryForm
          entry={props.entry}
          isEditing={isEditing}
          onUpdateEntry={props.onUpdateEntry}
          patientBirthDate={props.patientBirthDate}
        />
      )}
    </EnhancedEntryForm>
  );
};

Benefits of This Approach
Code Reuse: Eliminate duplication between modules
Type Safety: Maintain strong typing across your application
Flexibility: Allow domain-specific extensions when needed
Maintainability: Make adding new tracking features easier
Consistency: Ensure consistent error handling and loading states
Testability: Easier to test smaller, focused hooks
By implementing these changes, you'll achieve your goal of module independence while sharing common logic in a way that doesn't create tight coupling. Each module will be able to evolve independently, but still benefit from shared utilities and patterns.