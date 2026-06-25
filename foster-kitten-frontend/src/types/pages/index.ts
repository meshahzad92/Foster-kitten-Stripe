/**
 * File: index.ts
 * Path: src/types/pages
 */

// src/types/pages/index.ts

import type { Dispatch, SetStateAction } from 'react';
import type { BaseUser } from '@/types/auth';
import type { FirebaseDocument } from '@/types/firebase';
import type { Size, ColorVariant } from '@/types/components/common.types';

// Page Types
export type PageType = 'home' | 'analytics' | 'progress' | 'patients' | 'records' | 
                      'admin' | 'newPatients' | 'patientRecords' | 'caregiverProfile' |
                       'accountManagement' | 'login' | 'subscription';

// Extended Page Types
export type ExtendedPageType = PageType | 'extended';

// Base Props Types
export interface BasePageProps {
  currentPage: PageType;
  setCurrentPage: Dispatch<SetStateAction<PageType>>;
}

export interface HomePageProps {
  currentPage: ExtendedPageType;
  setCurrentPage: React.Dispatch<React.SetStateAction<ExtendedPageType>>;
}

export interface AuthenticatedPageProps extends BasePageProps {
  currentUser: BaseUser;
  onLogout: () => Promise<void>;
  initialPatientId?: string;
}

// Page Type Guards and Assertions
export function assertPageProps(
  props: Partial<BasePageProps>,
  required: Array<keyof BasePageProps>
): asserts props is BasePageProps {
  required.forEach(prop => {
    if (!(prop in props)) {
      throw new Error(`Missing required prop: ${String(prop)}`);
    }
    if (props[prop] === undefined) {
      throw new Error(`Required prop ${String(prop)} cannot be undefined`);
    }
  });
}

export const isValidPageType = (page: string): page is PageType => {
  const validPages = [
    'home',
    'analytics',
    'progress',
    'patients',
    'records',
    'admin',
    'newPatients',
    'patientRecords',
    'caregiverProfile',
    'accountManagement',
    'login',
    'subscription'
  ] as const;
  return validPages.includes(page as PageType);
};

export const isAuthenticatedPage = (page: PageType): boolean => {
  const publicPages: readonly PageType[] = ['login'] as const;
  return !publicPages.includes(page);
};