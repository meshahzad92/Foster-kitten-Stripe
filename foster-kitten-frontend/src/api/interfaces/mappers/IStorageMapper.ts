/**
 * File: IStorageMapper.ts
 * Path: src/api/interfaces/mappers
 */

// src/api/interfaces/mappers/IStorageMapper.ts

/**
 * Interface for mappers between domain models and storage models
 * @template TDomain - Domain model type
 * @template TStorage - Storage model type
 * @template TId - ID type (default: string)
 */
export interface IStorageMapper<TDomain, TStorage, TId = string> {
    /**
     * Convert a storage model to a domain model
     * @param id - The entity ID
     * @param storage - The storage model to convert
     * @returns The domain model
     */
    toDomain(id: TId, storage: TStorage): TDomain;
    
    /**
     * Convert a domain model to a storage model
     * @param domain - The domain model to convert
     * @returns The storage model
     */
    toStorage(domain: TDomain): TStorage;
  }
  
  /**
   * Interface for mappers with partial conversion capabilities
   * Used when only parts of a model need to be converted
   */
  export interface IPartialStorageMapper<TDomain, TStorage, TId = string> {
    /**
     * Convert a partial storage model to a partial domain model
     * @param id - The entity ID (optional)
     * @param storage - The partial storage model to convert
     * @returns The partial domain model
     */
    partialToDomain(storage: Partial<TStorage>, id?: TId): Partial<TDomain>;
    
    /**
     * Convert a partial domain model to a partial storage model
     * @param domain - The partial domain model to convert
     * @returns The partial storage model
     */
    partialToStorage(domain: Partial<TDomain>): Partial<TStorage>;
  }