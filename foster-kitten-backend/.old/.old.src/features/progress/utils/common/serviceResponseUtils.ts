/**
 * File: serviceResponseUtils.ts
 * Path: src/features/progress/utils/common
 */

// src/utils/serviceResponseUtils.ts

import type { ServiceResponse } from '@/api/services/common/BaseService';

/**
 * Helper for extracting data from a service response
 * @throws Error if the response was not successful
 */
export function extractServiceResponseData<T>(
  response: ServiceResponse<T>,
  defaultValue?: T
): T {
  if (response.success) {
    return response.data !== undefined ? response.data : (defaultValue as T);
  }
  
  throw new Error(response.error?.message || 'Service request failed');
}

/**
 * Check if a service response is successful
 */
export function isSuccessResponse<T>(
  response: ServiceResponse<T>
): boolean {
  return response.success === true;
}

/**
 * Create a wrapper to safely handle service responses
 */
export async function withServiceResponse<T>(
  serviceCall: Promise<ServiceResponse<T>>,
  onSuccess: (data: T) => void,
  onError: (error: Error) => void
): Promise<void> {
  try {
    const response = await serviceCall;
    
    if (response.success && response.data !== undefined) {
      onSuccess(response.data);
    } else {
      onError(new Error(response.error?.message || 'Service request failed'));
    }
  } catch (err) {
    onError(err instanceof Error ? err : new Error('Unknown error'));
  }
}