/**
 * File: StoolTab.tsx
 * Path: src/features/analytics/components/tabs
 */

import React from 'react';
import StoolGuidelines from '../tips/StoolGuidelines';
//import PatientOverviewStool from '../metrics/PatientOverviewStool';
import StoolChart from '../metrics/StoolChart';
import DataQualityStool from '../metrics/DataQualityStool';
import { RuleBasedNotice } from '../notices/RuleBasedNotice';
import { useNotificationRules } from '../../hooks/useNotificationRules';
import type { GrowthMetrics, StoolMetrics } from '@/domain/analytics';
import type { PatientInfo, StoolEntry } from '../../types/patientInfo';
import { createPatientInfo } from '../../types/patientInfo';
import type { StoolColor, StoolQuantity, StoolConsistencyScore } from '@/domain/progress/stool/types';

interface StoolTabProps {
  metrics: GrowthMetrics & {
    stoolData: StoolMetrics;
  };
}

export const StoolTab: React.FC<StoolTabProps> = ({ metrics }) => {
  const { patientInfo, measurementQuality, stoolData } = metrics;

  // Convert to standardized PatientInfo type
  const formattedPatientInfo = createPatientInfo(patientInfo);

  const patientMetrics = {
    patientName: patientInfo.name,
    ageInDays: patientInfo.ageInDays,
    stoolData: stoolData ? {
      lastEntry: stoolData.lastEntry ? {
        date: stoolData.lastEntry.date,
        consistency: stoolData.lastEntry.consistency,
        color: stoolData.lastEntry.color,
        quantity: stoolData.lastEntry.quantity
      } : undefined
    } : undefined
  };

  const notifications = useNotificationRules(patientMetrics, 'stool');

  if (!stoolData) {
    return (
      <div className="space-y-4">
        <StoolGuidelines />
        <div className="text-center py-8 text-gray-500">
          No stool data available for this patient
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      
      {/*
      <PatientOverviewStool 
        lastEntry={stoolData.lastEntry} 
        patientInfo={formattedPatientInfo}
      />
      */}

      <div className="space-y-4">
        {notifications.map((notification, index) => (
          <RuleBasedNotice
            key={`${notification.priority}-${index}`}
            notification={notification}
          />
        ))}
      </div>

      <StoolChart
        stoolData={stoolData}
        measurementQuality={measurementQuality}
        patientName={formattedPatientInfo.name}
        ageInDays={formattedPatientInfo.ageInDays}
      />

      <DataQualityStool
        stoolData={stoolData}
        measurementQuality={measurementQuality}
        ageInDays={formattedPatientInfo.ageInDays}
      />

      <StoolGuidelines />
    </div>
  );
};

export default StoolTab;