/**
 * File: index.ts
 * Path: src/types/auth
 */

//src/types/auth/index.ts

import type { User as FirebaseUser, UserMetadata } from 'firebase/auth';

// Define SubscriptionData interface
export interface SubscriptionData {
  status: string;
  planId: string;
  subscriptionId: string;
  environment: 'test' | 'live';
  currentPeriodEnd: any; // Using 'any' for Firestore Timestamp compatibility
  manuallyCreated?: boolean;
  createdAt?: any;
  createdBy?: string;
  canceledAt?: any;
  updatedAt?: any;
  lastInvoiceStatus?: string;
  lastInvoiceDate?: any;
}

export interface UserToJSON extends Record<string, unknown> {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  isAnonymous: boolean;
  providerData: any[];
  stsTokenManager: {
    refreshToken: string;
    accessToken: string;
    expirationTime: number;
  };
  createdAt: string;
  lastLoginAt: string;
  apiKey: string;
  appName: string;
  role?: string;
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;
}

export interface BaseUser extends FirebaseUser {
  role?: string;
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  providerId: string;
  metadata: UserMetadata;
  uid: string;
  toJSON(): UserToJSON;
}