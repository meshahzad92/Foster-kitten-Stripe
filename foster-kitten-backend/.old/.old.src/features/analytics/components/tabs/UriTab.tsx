/**
 * File: UriTab.tsx
 * Path: src/features/analytics/components/tabs
 */

// src/features/analytics/components/tabs/UriTab.tsx

import React from 'react';
import DataQualityUri from '@/features/analytics/components/metrics/DataQualityUri';
//import PatientOverviewUri from '@/features/analytics/components/metrics/PatientOverviewUri';
import { RuleBasedNotice } from '@/features/analytics/components/notices/RuleBasedNotice';
import { useNotificationRules } from '@/features/analytics/hooks/useNotificationRules';
import UriGuidelines from '@/features/analytics/components/tips/UriGuidelines';
import type { GrowthMetrics } from '@/domain/analytics';
import type { UriMetrics } from '@/features/analytics/types/uri';
import { PatientId } from '@/domain';

// Import URI-specific components
import UriChart from '@/features/analytics/components/metrics/UriChart';
import SimplifiedUriCareIndicator from '../metrics/SimplifiedUriCareIndicator';
import UriSymptomProgression from '../metrics/UriSymptomProgression';

// Import our consolidated components
import UriCareDecisionSupport from '@/features/analytics/components/metrics/UriCareDecisionSupport';
//import UriSymptomMonitoringHub from '@/features/analytics/components/metrics/UriSymptomMonitoringHub';
//import UriRecoveryManagement from '@/features/analytics/components/metrics/UriRecoveryManagement';


interface UriTabProps {
  metrics: GrowthMetrics & {
    uriData: UriMetrics;
  };
}

export const UriTab: React.FC<UriTabProps> = ({ metrics }) => {
  const { patientInfo, measurementQuality, uriData } = metrics;

  // Create a patient info object directly from the metrics data
  const formattedPatientInfo = {
    id: patientInfo.id as PatientId,
    name: patientInfo.name,
    ageInDays: patientInfo.ageInDays,
    dateStarted: patientInfo.startDate
  };

  // Prepare metrics for notification rules
  const patientMetrics = {
    patientName: patientInfo.name,
    ageInDays: patientInfo.ageInDays,
    uriData: uriData ? {
      lastEntry: uriData.lastEntry ? {
        date: uriData.lastEntry.date,
        highestScore: uriData.lastEntry.highestScore,
        careRecommendation: uriData.lastEntry.careRecommendation,
        symptoms: uriData.lastEntry.symptoms
      } : undefined,
      entries: uriData.entries // Include all entries for rules that need historical data
    } : undefined
  };

  // Get applicable notification rules for URI
  const notifications = useNotificationRules(patientMetrics, 'uri');

  if (!uriData) {
    return (
      <div className="space-y-4">
        <UriGuidelines />
        <div className="text-center py-8 text-gray-500">
          No URI data available for this patient
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/*
      <PatientOverviewUri 
        lastEntry={uriData.lastEntry} 
        patientInfo={formattedPatientInfo}
      />
      */}

      {/* Display notifications */}

<div className="space-y-4">
        {notifications.map((notification, index) => (
          <RuleBasedNotice
            key={`${notification.priority}-${index}`}
            notification={notification}
          />
        ))}
      </div>

      {/* Use our consolidated Care Decision Support component */}
      {/*
      <UriCareDecisionSupport
        uriData={uriData}
        measurementQuality={measurementQuality}
        patientName={formattedPatientInfo.name}
        ageInDays={formattedPatientInfo.ageInDays}
      />
      */}

{/*<SimplifiedUriCareIndicator
        uriData={uriData}
        measurementQuality={measurementQuality}
        patientName={formattedPatientInfo.name}
        ageInDays={formattedPatientInfo.ageInDays}
      />
      */}

      <UriChart
        uriData={uriData}
        measurementQuality={measurementQuality}
        patientName={formattedPatientInfo.name}
        ageInDays={formattedPatientInfo.ageInDays}
      />

{/*}
      <UriSymptomMonitoringHub
        uriData={uriData}
        measurementQuality={measurementQuality}
        patientName={formattedPatientInfo.name}
        ageInDays={formattedPatientInfo.ageInDays}
      />
      /*}

      {/*
      <UriRecoveryManagement
        uriData={uriData}
        measurementQuality={measurementQuality}
        ageInDays={formattedPatientInfo.ageInDays}
        patientName={formattedPatientInfo.name}
      />
      */}

{/*}
<UriSymptomProgression
        uriData={uriData}
        measurementQuality={measurementQuality}
        patientName={formattedPatientInfo.name}
        ageInDays={formattedPatientInfo.ageInDays}
      />
      */}

      <DataQualityUri
        uriData={uriData}
        measurementQuality={measurementQuality}
        ageInDays={formattedPatientInfo.ageInDays}
      />

      <UriGuidelines />
    </div>
  );
};

export default UriTab;