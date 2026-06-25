/**
 * File: AnalyticsContent.tsx
 * Path: src/features/analytics/components
 */

// src/features/analytics/components/AnalyticsContent.tsx

import React from 'react';
import TabNavigation from '@/features/analytics/components/navigation/TabNavigation';
import { ErrorState } from './ErrorState';
import { WeightTab } from '@/features/analytics/components/tabs/WeightTab';
import { StoolTab } from '@/features/analytics/components/tabs/StoolTab';
import { UriTab } from '@/features/analytics/components/tabs/UriTab';
import { FileText } from 'lucide-react';
import ContextualMessage from '@/components/common/ui/ContextualMessage';
import type { GrowthMetrics, StoolMetrics } from '@/domain/analytics';
import type { UriMetrics } from '@/features/analytics/types/uri';
import type { PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient/id';
import type { TabType } from '@/features/analytics/types/components';

interface AnalyticsContentProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  growthMetrics: GrowthMetrics | null;
  stoolMetrics: StoolMetrics | null;
  uriMetrics: UriMetrics | null;
  isLoading: boolean;
  error?: { message: string } | null;
}

export const AnalyticsContent: React.FC<AnalyticsContentProps> = ({
  activeTab,
  setActiveTab,
  growthMetrics,
  stoolMetrics,
  uriMetrics,
  isLoading,
  error
}) => {
  const renderTabContent = () => {
    // During loading, return null to prevent showing any content
    // This prevents the "No Data Available" message from flashing
    if (isLoading) {
      return null;
    }

    // Only show no data message if we're not loading and there's no metrics
    if (!growthMetrics) {
      return (
        <ContextualMessage
          type="hint"
          title="No Data Available"
          icon={<FileText className="h-6 w-6" />}
        >
          <p>No measurement data is available for this kitten.</p>
          <p className="mt-2">Try recording some measurements in the Progress section to view analytics.</p>
        </ContextualMessage>
      );
    }

    // Ensure patientInfo.id is properly typed as PatientId
    const metrics = {
      ...growthMetrics,
      patientInfo: {
        ...growthMetrics.patientInfo,
        id: createPatientId(growthMetrics.patientInfo.id)
      }
    };

    // Use key-based remounting for consistent tab transitions
    return (
      <div key={`analytics-tab-${activeTab}`}>
        {activeTab === 'weight' && <WeightTab metrics={metrics} />}
        {activeTab === 'stool' && stoolMetrics && (
          <StoolTab
            metrics={{
              ...metrics,
              stoolData: stoolMetrics
            }}
          />
        )}
        {activeTab === 'uri' && uriMetrics && (
          <UriTab
            metrics={{
              ...metrics,
              uriData: uriMetrics
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <TabNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {error ? (
        <ErrorState message={error.message} />
      ) : (
        // Add a min-height container to prevent layout shifts during loading
        <div className="min-h-[200px]">
          {renderTabContent()}
        </div>
      )}
    </div>
  );
};