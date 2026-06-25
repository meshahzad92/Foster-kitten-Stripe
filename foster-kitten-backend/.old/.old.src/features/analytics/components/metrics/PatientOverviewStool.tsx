/**
 * File: PatientOverviewStool.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/PatientOverviewStool.tsx
import React from 'react';
import { getConsistencyLabel, getColorLabel, getQuantityLabel } from '@/domain/progress/stool/constants';
import { formatDate, createUTCDate } from '@/utils/dates/dateUtils';
import type { PatientInfo, StoolEntry } from '../../types/patientInfo';

interface PatientOverviewStoolProps {
  lastEntry: StoolEntry | null;
  patientInfo?: PatientInfo; // Optional for backward compatibility
}

const PatientOverviewStool: React.FC<PatientOverviewStoolProps> = ({ 
  lastEntry,
  patientInfo 
}) => {
  if (!lastEntry) {
    return (
      <div className="bg-white rounded-lg border border-[#a964a2] p-4" role="region" aria-label="No Stool Data">
        <p className="text-gray-500">No stool data available{patientInfo ? ` for ${patientInfo.name}` : ''}</p>
      </div>
    );
  }

  const lastDate = formatDate(createUTCDate(lastEntry.date), {
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="bg-white rounded-lg border border-[#a964a2] p-4" role="region" aria-label="Stool Overview">
      <div className="flex flex-col gap-2">
        <div className="flex items-center">
          <dt className="text-sm font-medium text-[#636ecf] w-16">Type:</dt>
          <dd className="text-base font-semibold text-[#2a573d] flex items-center gap-2">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6]">
              {getConsistencyLabel(lastEntry.consistency)}
            </span>
            <span className="text-sm text-gray-500" aria-label="recorded on">
              ({lastDate})
            </span>
          </dd>
        </div>

        <div className="flex items-center">
          <dt className="text-sm font-medium text-[#636ecf] w-16">Color:</dt>
          <dd className="text-base font-semibold text-[#2a573d]">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6]">
              {getColorLabel(lastEntry.color)}
            </span>
          </dd>
        </div>

        <div className="flex items-center">
          <dt className="text-sm font-medium text-[#636ecf] w-16">Amount:</dt>
          <dd className="text-base font-semibold text-[#2a573d]">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6]">
              {getQuantityLabel(lastEntry.quantity)}
            </span>
          </dd>
        </div>
      </div>
    </div>
  );
};

export default PatientOverviewStool;