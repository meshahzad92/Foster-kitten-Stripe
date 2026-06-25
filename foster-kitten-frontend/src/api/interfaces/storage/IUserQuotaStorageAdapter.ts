/**
 * File: IUserQuotaStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/IUserQuotaStorageAdapter.ts

export interface IUserQuotaStorageAdapter {
  initialize(): Promise<void>;
  getUserEntryCount(userId: string): Promise<number>;
  getUserEntryLimit(userId: string): Promise<number>;
  incrementEntryCount(userId: string): Promise<number>;
  decrementEntryCount(userId: string): Promise<number>;
}