/**
 * File: index.ts
 * Path: src/features/auth/types
 */

// src/features/auth/types/index.ts

import { UserToJSON } from '@/types';
import { User as FirebaseUser } from 'firebase/auth';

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

// Base types
export interface UserData {
  email: string | null;
  role: 'admin' | 'user';
  createdAt: string;
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;
  // We'll remove emailVerified from UserData since it's already in FirebaseUser
}

// Specify properties we want to omit from UserData when extending FirebaseUser
type OmittedUserDataProps = 'email';

export interface ExtendedUser extends FirebaseUser, Partial<Omit<UserData, OmittedUserDataProps>> {
  email: string | null;  // This matches FirebaseUser's email type
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;

  toJSON(): UserToJSON;
}

export interface AuthContextType {
  currentUser: ExtendedUser | null;
  loading: boolean;
  signup: (email: string, password: string) => Promise<FirebaseUser>;
  login: (email: string, password: string) => Promise<FirebaseUser>; // Changed from Promise<void>
  logout: () => Promise<void>;
  sendVerificationEmail: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  updateEmail: (currentPassword: string, newEmail: string) => Promise<boolean>;
}

export interface AuthProps {
  children: React.ReactNode;
}

// Component props types
export type AuthMode = 'login' | 'signup';

export interface LoginProps {
  onSwitchToSignup: () => void;
  setCurrentTab?: (tab: AuthMode) => void;
  onLoginSuccess?: () => void;
}

export interface SignUpProps {
  onSwitchToLogin: () => void;
  setCurrentTab: (tab: AuthMode) => void;
  onSignupSuccess?: () => void;
}

export interface AuthTabsProps {
  defaultTab?: AuthMode;
  onAuthSuccess?: () => void;
  onTabChange?: (tab: AuthMode) => void;
}