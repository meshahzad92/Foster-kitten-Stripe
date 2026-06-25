/**
 * File: routes.ts
 * Path: src/features/caregiver
 */

// src/features/caregiver/routes.ts

import { CaregiverPage } from '@/features/caregiver/index';
import type { RouteConfig } from '@/types/router';

export const caregiverRoutes: RouteConfig[] = [
  {
    path: '/profile',
    element: CaregiverPage,
    protected: true,
    roles: ['user', 'admin']
  }
];

export { CaregiverPage };