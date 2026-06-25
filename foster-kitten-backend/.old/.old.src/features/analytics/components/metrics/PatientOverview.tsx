/**
 * File: PatientOverview.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/PatientOverview.tsx
import React from 'react';
import type { MeasurementQuality } from '@/types/shared/responses';
import type { WeightData } from '@/features/analytics/types/analytics';
import type { PatientInfo } from '@/features/analytics/types/patientInfo';
import { formatAge } from '../../types/growth';

interface PatientOverviewProps {
  patientInfo: PatientInfo;
  weightData: WeightData;
  measurementQuality: MeasurementQuality;
}

const PatientOverview: React.FC<PatientOverviewProps> = ({
  patientInfo,
  weightData,
  measurementQuality
}) => {
  const lastWeighDate = weightData?.previousWeights?.[0]?.date
    ? new Date(weightData.previousWeights[0].date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
    : "N/A";

  return (
    <div className="bg-white rounded-lg border border-[#a964a2] p-4" role="region" aria-label="Patient Overview">
      <div className="flex flex-col gap-2">
        <div className="flex items-center">
          <dt className="text-sm font-medium text-[#636ecf] w-16">Weight:</dt>
          <dd className="text-base font-semibold text-[#2a573d] flex items-center gap-2">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6]">
              {weightData?.lastWeight ? `${weightData.lastWeight} oz` : "N/A"}
            </span>
            <span className="text-sm text-gray-500" aria-label="measured on">
              ({lastWeighDate})
            </span>
          </dd>
        </div>

        <div className="flex items-center">
          <dt className="text-sm font-medium text-[#636ecf] w-16">Age:</dt>
          <dd className="text-base font-semibold text-[#2a573d]">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6]">
              {formatAge(patientInfo.ageInDays)}
            </span>
          </dd>
        </div>
      </div>
    </div>
  );
};

export default PatientOverview;