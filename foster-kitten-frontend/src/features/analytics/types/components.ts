/**
 * File: components.ts
 * Path: src/features/analytics/types
 */

// src/features/analytics/types/components.ts

import type { UserMetadata } from 'firebase/auth';
import type { 
    WeightData, 
    StoolMetrics,
    GrowthMetrics,
    CompleteMetrics
} from './analytics';
import type { UriMetrics, CompleteUriMetrics } from './uri';
import type { MeasurementQuality } from '@/types/shared/responses';
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { PageType } from '@/types/pages';
import type { UIDateString } from '@/types/core/progress';

// Page Props
export interface AnalyticsPageProps {
  currentPage: PageType;
  setCurrentPage: React.Dispatch<React.SetStateAction<PageType>>;
  onLogout: () => Promise<void>;
  readonly currentUser: User;
  selectedPatient?: PatientId;
}

// Content Component Props
export interface AnalyticsContentProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  growthMetrics: GrowthMetrics | null;
  stoolMetrics: StoolMetrics | null;
  uriMetrics: UriMetrics | null;
  isLoading: boolean;
  error?: { message: string } | null;
}

// Shared Component Props
export interface DataQualityProps {
  weightData: WeightData;
  measurementQuality: MeasurementQuality;
  ageInDays: number;
}

export interface DataQualityStoolProps {
  stoolData: StoolMetrics;
  measurementQuality: MeasurementQuality;
  ageInDays: number;
}

export interface DataQualityUriProps {
  uriData: UriMetrics;
  measurementQuality: MeasurementQuality;
  ageInDays: number;
}

export interface PatientOverviewProps {
  patientInfo: {
    id: PatientId;
    name: string;
    dateStarted: UIDateString;
    ageInDays: number;
    dob?: UIDateString;
  };
  weightData: WeightData;
  measurementQuality: MeasurementQuality;
}

export interface PatientOverviewStoolProps {
  lastEntry: {
    date: UIDateString;
    consistency: number;
    color: string;
    quantity: string;
  } | null;
}

export interface PatientOverviewUriProps {
  lastEntry: {
    date: UIDateString;
    highestScore: number;
    careRecommendation: string;
    symptoms: Array<{
      symptomType: string;
      score: number;
    }>;
  } | null;
  patientInfo?: {
    id: PatientId;
    name: string;
    ageInDays: number;
  };
}

// Chart Component Props
export interface ChartProps {
  patientName: string;
  ageInDays: number;
  measurementQuality: MeasurementQuality;
}

export interface WeightChartProps extends ChartProps {
  weightData: WeightData;
}

export interface StoolChartProps extends ChartProps {
  stoolData: StoolMetrics;
}

export interface UriChartProps extends ChartProps {
  uriData: UriMetrics;
}

export interface UriSeverityGaugeProps {
  highestScore: number;
  careRecommendation: string;
  ageInDays: number;
}

export interface WeightRangeGaugeProps {
  ageInDays: number;
  currentWeight: number;
}

// Tab Component Props
export interface TabProps {
  metrics: CompleteMetrics;
}

export interface UriTabProps {
  metrics: CompleteUriMetrics;
}

export type TabType = 'weight' | 'stool' | 'uri';

// Notification Component Props
export interface RuleBasedNoticeProps {
  notification: {
    ruleId: string;
    triggered: boolean;
    severity: string;
    priority: number;
    message?: string;
  };
}

// User type from Firebase Auth
export interface User {
  email: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
  metadata: UserMetadata;
  providerData: any[];
  refreshToken: string;
  tenantId: string | null;
  uid: string;
  delete(): Promise<void>;
  getIdToken(forceRefresh?: boolean): Promise<string>;
  getIdTokenResult(forceRefresh?: boolean): Promise<{ 
    authTime: string; 
    expirationTime: string; 
    issuedAtTime: string; 
    signInProvider: string | null; 
    signInSecondFactor: string | null; 
    token: string; 
    claims: Record<string, unknown>; 
  }>;
  reload(): Promise<void>;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  providerId: string;
  toJSON(): Record<string, unknown>;
}