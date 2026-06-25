/**
 * File: PatientStateDisplay.tsx
 * Path: src/components/common/components
 */

// src/components/common/components/PatientStateDisplay.tsx
import React, { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { PatientDeterminationStatus } from '@/hooks/usePatientStatusState';
import type { PatientId } from '@/domain/patient';
import EmptyStateMessage from '@/components/common/ui/EmptyStateMessage';
import { Pets } from '@mui/icons-material';

interface PatientStateDisplayProps {
  status: PatientDeterminationStatus;
  selectedPatient: PatientId | undefined;
  onAddNew?: () => void;
  emptyMessage?: string;
  children: ReactNode;
  isLoading?: boolean; // New optional loading prop
  requireSelection?: boolean; // New optional selection requirement flag
}

export const PatientStateDisplay: React.FC<PatientStateDisplayProps> = ({
  status,
  selectedPatient,
  onAddNew,
  emptyMessage = "Please add a kitten to view data.",
  children,
  isLoading = false, // Default to not loading
  requireSelection = false // Default to not requiring selection
}) => {
  // Keep delay logic for backward compatibility
  const [showNoPatients, setShowNoPatients] = useState(false);
  
  useEffect(() => {
    // Only set showNoPatients to true if we're sure there are no patients
    // and after a delay to avoid flashing
    let timer: NodeJS.Timeout;
    
    if (status === 'no-patients' && !isLoading) {
      // Wait a bit longer to make sure we're really in the "no patients" state
      timer = setTimeout(() => {
        setShowNoPatients(true);
      }, 1000); // 1 second delay
    } else {
      setShowNoPatients(false);
    }
    
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [status, isLoading]);

  // For undetermined state or initial no-patients state, return empty container to maintain layout
  // This is crucial to prevent the flashing/disappearing content issue
  if (status === 'undetermined' || isLoading || (status === 'no-patients' && !showNoPatients)) {
    return <div className="min-h-[200px]">{/* Empty content during loading */}</div>;
  }

  // Only show no-patients message after the delay when we're sure
  if (status === 'no-patients' && showNoPatients) {
    const instructions = (
      <ol className="list-decimal pl-8 space-y-3 text-base">
        <li>Click on the "<span className="font-medium text-purple-600">Select Kitten</span>" button at the top of the screen</li>
        <li>Click the "<span className="font-medium text-purple-600">+ New</span>" button in the dropdown</li>
        <li>Fill out the kitten's information and save</li>
      </ol>
    );

    return (
      <EmptyStateMessage
        title="No Kittens Added Yet"
        message={emptyMessage}
        instructions={instructions}
        actionText={onAddNew ? "Add New Kitten" : undefined}
        onAction={onAddNew}
        icon={<Pets sx={{ fontSize: 32 }} />}
      />
    );
  }
  
  // If selection is required and we don't have a selectedPatient, render nothing
  if (requireSelection && selectedPatient === undefined && status === 'has-patients') {
    return null;
  }

  // If we got here, show the children
  return <>{children}</>;
}

export default PatientStateDisplay;