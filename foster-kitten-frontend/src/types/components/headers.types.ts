/**
 * File: headers.types.ts
 * Path: src/types/components
 */

import type { ReactNode } from 'react';

export interface BaseHeaderProps {
  /** Current page title */
  currentPage: string;
  /** Page navigation handler */
  onNavigation: (page: string) => void;
  /** Logout handler */
  onLogout: () => Promise<void>;
  /** Optional right content */
  rightContent?: ReactNode;
  /** Optional title */
  title?: string;
}