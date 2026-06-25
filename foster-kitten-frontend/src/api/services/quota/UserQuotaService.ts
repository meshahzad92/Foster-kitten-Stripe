/**
 * File: UserQuotaService.ts
 * Path: src/api/services/quota
 */

// src/api/services/quota/UserQuotaService.ts

import { BaseService } from '@/api/services/common/BaseService';
import { FirestoreUserQuotaAdapter } from '@/api/adapters/storage/firestore/FirestoreUserQuotaAdapter';
import { createISO8601Date } from '@/domain/shared/DateType';

export class QuotaError extends Error {
  code: string;
  
  constructor(message: string, code: string) {
    super(message);
    this.name = 'QuotaError';
    this.code = `QUOTA_${code}`;
  }
}

export class UserQuotaService extends BaseService {
  async healthCheck(): Promise<boolean> {
    // Implement the health check logic here
    return true;
  }
  private static instance: UserQuotaService;
  private storageAdapter: FirestoreUserQuotaAdapter;

  private constructor() {
    super('UserQuotaService');
    this.storageAdapter = new FirestoreUserQuotaAdapter();
  }

  static getInstance(): UserQuotaService {
    if (!UserQuotaService.instance) {
      UserQuotaService.instance = new UserQuotaService();
    }
    return UserQuotaService.instance;
  }

  protected async initializeService(): Promise<void> {
    try {
      await this.storageAdapter.initialize();
      this.initialized = true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  protected handleError(error: unknown): QuotaError {
    if (error instanceof Error) {
      return new QuotaError(error.message, error.name);
    }
    return new QuotaError(String(error), 'UNKNOWN_ERROR');
  }

  /**
   * Check if a user has reached their entry limit
   */
  public async checkQuota(userId: string): Promise<{ 
    hasReachedLimit: boolean; 
    count: number; 
    limit: number 
  }> {
    this.ensureInitialized();

    try {
      const count = await this.storageAdapter.getUserEntryCount(userId);
      const limit = await this.storageAdapter.getUserEntryLimit(userId);
      
      return {
        hasReachedLimit: count >= limit,
        count,
        limit
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Increment the entry count for a user and throw error if limit reached
   */
  public async incrementEntryCount(userId: string): Promise<void> {
    this.ensureInitialized();

    try {
      const { hasReachedLimit, limit } = await this.checkQuota(userId);
      
      if (hasReachedLimit) {
        throw new QuotaError(
          `You have reached the limit of ${limit} entries. Please delete some entries to add new ones.`,
          'LIMIT_REACHED'
        );
      }
      
      await this.storageAdapter.incrementEntryCount(userId);
    } catch (error) {
      if (error instanceof QuotaError) {
        throw error;
      }
      throw this.handleError(error);
    }
  }

  /**
   * Decrement the entry count for a user
   */
  public async decrementEntryCount(userId: string): Promise<void> {
    this.ensureInitialized();

    try {
      await this.storageAdapter.decrementEntryCount(userId);
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

export const userQuotaService = UserQuotaService.getInstance();

// Initialize the service in the background
(async () => {
  try {
    await userQuotaService.initialize();
  } catch (error) {
    console.error('Failed to initialize UserQuotaService:', error);
  }
})();