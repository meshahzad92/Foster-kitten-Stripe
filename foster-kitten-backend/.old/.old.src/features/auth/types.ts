/**
 * File: types.ts
 * Path: src/features/auth
 */

// src/features/auth/types.ts
import type { User as FirebaseUser } from 'firebase/auth';

export type AuthMode = 'login' | 'signup';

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

export interface AuthTabsProps {
  defaultTab?: AuthMode;
  onAuthSuccess?: () => void;
  onTabChange?: (tab: AuthMode) => void;
}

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

export interface AuthProps {
  children: React.ReactNode;
}

export interface UserData {
  role?: string;
  createdAt?: string;
  email?: string | null;
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;
  [key: string]: any;
}

export interface ExtendedUser extends FirebaseUser {
  role?: string;
  createdAt?: string;
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;
  [key: string]: any;
  toJSON: () => any;
}

export interface AuthContextType {
  currentUser: ExtendedUser | null;
  signup: (email: string, password: string) => Promise<FirebaseUser>;
  login: (email: string, password: string) => Promise<FirebaseUser>;
  logout: () => Promise<void>;
  sendVerificationEmail: () => Promise<boolean>;
  updateEmail: (currentPassword: string, newEmail: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  loading: boolean;
}