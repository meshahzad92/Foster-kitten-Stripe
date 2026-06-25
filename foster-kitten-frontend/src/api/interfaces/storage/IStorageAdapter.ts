/**
 * File: IStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/IStorageAdapter.ts

/**
 * Base interface for all storage adapters
 * Provides common initialization and connection methods
 */
export interface IStorageAdapter {
  /**
   * Initialize the adapter, ensuring it's ready for use
   */
  initialize(): Promise<void>;

  /**
   * Check if the adapter has been initialized
   * @returns true if initialized, false otherwise
   */
  isInitialized(): boolean;

  /**
   * Test connection to the underlying storage system
   * @returns true if connection is successful, false otherwise
   */
  checkConnection(): Promise<boolean>;
}
