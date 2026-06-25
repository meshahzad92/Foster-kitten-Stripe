/**
 * File: PatientStatusBadge.tsx
 * Path: src/features/patient-records/components/common
 */

// src/features/patient-records/components/common/PatientStatusBadge.tsx

import React from 'react';
import { Cat, CheckCircle, Archive } from 'lucide-react';
import type { PatientStatus } from '@/domain/patient';
import { getPatientStatusClasses } from '@/lib/theme';
import { cn } from '@/lib/utils';

interface PatientStatusBadgeProps {
  status: PatientStatus;
}

const PatientStatusBadge: React.FC<PatientStatusBadgeProps> = ({ status }) => {
  // Map status to icons and labels
  const statusConfig: Record<PatientStatus, {
    icon: React.ReactNode;
    label: string;
  }> = {
    active: {
      icon: <Cat className="w-3 h-3 mr-1" />,
      label: 'Active'
    },
    completed: {
      icon: <CheckCircle className="w-3 h-3 mr-1" />,
      label: 'Completed'
    },
    archived: {
      icon: <Archive className="w-3 h-3 mr-1" />,
      label: 'Archived'
    }
  };

  const config = statusConfig[status];
  const statusClasses = getPatientStatusClasses(status);

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
      statusClasses
    )}>
      {config.icon}
      {config.label}
    </span>
  );
};

export default PatientStatusBadge;