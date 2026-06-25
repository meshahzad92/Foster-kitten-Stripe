/**
 * File: useUriEntries.ts
 * Path: src/features/progress/hooks/common
 */

// src/features/progress/hooks/useUriEntries.ts

import { createEntriesHook } from './createEntriesHook';
import type { UriEntryUI } from '@/types/core/progress';
import { uriService } from '@/api/services/uri/UriService';

/**
 * Custom hook for managing URI entries for a patient
 * Implemented using the entries hook factory
 */
export const useUriEntries = createEntriesHook<UriEntryUI>(
  uriService,
  'uri'
);

export default useUriEntries;