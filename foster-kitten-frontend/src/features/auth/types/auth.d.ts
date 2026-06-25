/**
 * File: auth.d.ts
 * Path: src/features/auth/types
 */

// src/features/auth/types/auth.d.ts
import { User as FirebaseUser } from 'firebase/auth';
import { UserToJSON } from '@/types';

// Define SubscriptionData interface
declare interface SubscriptionData {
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

// Declare AuthContextType to ensure resetPassword is recognized
declare interface AuthContextType {
  currentUser: ExtendedUser | null;
  loading: boolean;
  signup: (email: string, password: string) => Promise<FirebaseUser>;
  login: (email: string, password: string) => Promise<FirebaseUser>; // Changed from Promise<void>
  logout: () => Promise<void>;
  sendVerificationEmail: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  updateEmail: (currentPassword: string, newEmail: string) => Promise<boolean>;
}

declare interface UserData {
  email: string | null;
  role: 'admin' | 'user';
  createdAt: string;
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;
}

declare interface ExtendedUser extends FirebaseUser, Partial<Omit<UserData, 'email'>> {
  email: string | null;
  subscription?: SubscriptionData | null;
  stripeCustomerId?: string | null;
  stripeTestCustomerId?: string | null;
  toJSON(): UserToJSON;
}