/**
 * File: PatientOverviewUri.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/PatientOverviewUri.tsx
import React from 'react';
import { getSeverityLabel, getCareRecommendationText } from '@/features/progress/utils/uri/uriUtils';
import { formatDate, createUTCDate } from '@/utils/dates/dateUtils';
import type { PatientOverviewUriProps } from '../../types/components';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import { UriSeverityScore, UriCareRecommendation } from '@/domain/progress/uri/types';

const PatientOverviewUri: React.FC<PatientOverviewUriProps> = ({ 
  lastEntry,
  patientInfo 
}) => {
  if (!lastEntry) {
    return (
      <div className="bg-white rounded-lg border border-[#a964a2] p-4" role="region" aria-label="No URI Data">
        <p className="text-gray-500">No URI data available{patientInfo ? ` for ${patientInfo.name}` : ''}</p>
      </div>
    );
  }

  const lastDate = formatDate(createUTCDate(lastEntry.date), {
    month: 'short',
    day: 'numeric'
  });

  // Get the top 2 highest severity symptoms to display
  const topSymptoms = [...lastEntry.symptoms]
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  return (
    <div className="bg-white rounded-lg border border-[#a964a2] p-4" role="region" aria-label="URI Overview">
      <div className="flex flex-col gap-3">
        <div className="flex items-center">
          <dt className="text-sm font-medium text-[#636ecf] w-24">Severity:</dt>
          <dd className="text-base font-semibold text-[#2a573d] flex items-center gap-2">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6]">
              {getSeverityLabel(lastEntry.highestScore as UriSeverityScore)}
            </span>
            <span className="text-sm text-gray-500" aria-label="recorded on">
              ({lastDate})
            </span>
          </dd>
        </div>

        <div className="flex items-start">
          <dt className="text-sm font-medium text-[#636ecf] w-24">Care:</dt>
          <dd className="text-base font-semibold text-[#2a573d] flex-1">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6] inline-block">
              {getCareRecommendationText(lastEntry.careRecommendation as UriCareRecommendation)}
            </span>
          </dd>
        </div>

        <div className="flex items-center">
          <dt className="text-sm font-medium text-[#636ecf] w-24">Symptoms:</dt>
          <dd className="text-base font-semibold text-[#2a573d]">
            <span className="bg-[#e8f7f0] px-2 py-1 rounded-md border border-[#a3e0c6]">
              {topSymptoms.length > 0 ? 
                URI_SYMPTOMS[topSymptoms[0].symptomType]?.label || topSymptoms[0].symptomType
                : 'None'
              }
              {lastEntry.symptoms.length > 1 && (
                <span className="text-xs text-gray-500 ml-1">
                  (+{lastEntry.symptoms.length - 1} more)
                </span>
              )}
            </span>
          </dd>
        </div>
      </div>
    </div>
  );
};

export default PatientOverviewUri;