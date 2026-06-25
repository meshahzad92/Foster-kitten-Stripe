/**
 * File: router.ts
 * Path: src/types
 */

// src/types/router.ts

import { FC } from 'react';
import type { BasePageProps, AuthenticatedPageProps } from '@/types/pages';

/**
 * Route configuration interface
 * Used for defining route metadata for features
 */
export interface RouteConfig {
  path: string;
  element: FC<BasePageProps> | FC<AuthenticatedPageProps>;
  protected?: boolean;
  roles?: string[];
}