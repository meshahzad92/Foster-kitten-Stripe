/**
 * File: ProgressContent.tsx
 * Path: src/features/progress/components
 */

// src/features/progress/components/ProgressContent.tsx

import React from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TabNavigation from '@/features/progress/components/common/TabNavigation';
import GrowthTab from '../tabs/GrowthTab';
import StoolTab from '../tabs/StoolTab';
import UriTab from '../tabs/UriTab';
import KittenPhotoWidget from '@/components/common/photos/KittenPhotoWidget';
import type { ProgressTabType, ProgressEntryUI } from '@/types/core/progress';
import type { PatientProfile } from '@/domain/patient';
import ContextualMessage from '@/components/common/ui/ContextualMessage';

interface ProgressContentProps {
  selectedPatient: string;
  patientData: PatientProfile | null;
  entries: ProgressEntryUI[];
  isLoading: boolean;
  error: Error | null;
  activeTab: ProgressTabType;
  onTabChange: (tab: ProgressTabType) => void;
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, updates: Partial<ProgressEntryUI>) => void;
  onDeleteEntry: (entryId: string) => void;
  isDeleting: boolean;
  isExpanded: (entryId: string, isNew?: boolean) => boolean;
  setExpanded: (entryId: string, expanded: boolean) => void;
  editingEntryId: string | null;
  setEditingEntryId: (id: string | null) => void;
}

const ProgressContent: React.FC<ProgressContentProps> = ({
  selectedPatient,
  patientData,
  entries,
  isLoading,
  error,
  activeTab,
  onTabChange,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  isDeleting,
  isExpanded,
  setExpanded,
  editingEntryId,
  setEditingEntryId
}) => {
  // Get the birth date if available, otherwise use a fallback
  const patientBirthDate = patientData?.dateOfBirth || new Date().toISOString();

  // Common props for both tabs to ensure consistent rendering
  const commonTabProps = {
    entries,
    onUpdateEntry,
    onDeleteEntry,
    isDeleting,
    isExpanded,
    setExpanded,
    patientBirthDate,
    isLoading
  };

  // Render error state if there's an error
  if (error) {
    return (
      <div className="space-y-6">
        {/* Tab Navigation */}
        <div className="w-full">
          <TabNavigation 
            activeTab={activeTab}
            onTabChange={onTabChange}
          />
        </div>
        
        <ContextualMessage type="info" title="Error Loading Data">
          <p>We encountered a problem while loading your data: {error.message}</p>
          <p className="mt-2">Please try refreshing the page or come back later.</p>
        </ContextualMessage>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="w-full">
        <TabNavigation 
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
      </div>
      
      {/* Add Entry button to right corner */}
      <div className="flex justify-end">
        {selectedPatient && selectedPatient !== 'loading' && (
          <Button
            onClick={onAddEntry}
            disabled={isLoading}
            size="sm"
            className="gap-1"
            aria-label={`Add new ${activeTab} entry`}
          >
            <PlusCircle className="h-4 w-4" /> 
            Add {activeTab === 'growth' ? 'Weight' : activeTab === 'stool' ? 'Stool' : 'URI'} Entry
          </Button>
        )}
      </div>

      {/* The key prop forces a complete remount of tab content when switching */}
      <div key={`tab-content-${activeTab}`} className="min-h-[200px]">
        {activeTab === 'growth' && (
          <GrowthTab {...commonTabProps} onAddEntry={onAddEntry} />
        )}
        
        {activeTab === 'stool' && (
          <StoolTab {...commonTabProps} onAddEntry={onAddEntry} />
        )}
        
        {activeTab === 'uri' && (
          <UriTab {...commonTabProps} onAddEntry={onAddEntry} />
        )}
      </div>
    </div>
  );
};

export default ProgressContent;