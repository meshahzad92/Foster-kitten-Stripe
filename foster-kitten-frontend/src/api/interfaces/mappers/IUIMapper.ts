/**
 * File: IUIMapper.ts
 * Path: src/api/interfaces/mappers
 */

// src/api/interfaces/mappers/IUIMapper.ts

/**
 * Interface for mappers between domain models and UI models
 * @template TDomain - Domain model type
 * @template TUI - UI model type
 */
export interface IUIMapper<TDomain, TUI> {
    /**
     * Convert a domain model to a UI model
     * @param domain - The domain model to convert
     * @returns The UI model
     */
    toUI(domain: TDomain): TUI;
    
    /**
     * Convert a UI model to a domain model
     * @param ui - The UI model to convert
     * @returns The domain model
     */
    toDomain(ui: TUI): TDomain;
  }
  
  /**
   * Interface for mappers with partial conversion capabilities
   * Used when only parts of a model need to be converted
   */
  export interface IPartialUIMapper<TDomain, TUI> {
    /**
     * Convert a partial domain model to a partial UI model
     * @param domain - The partial domain model to convert
     * @returns The partial UI model
     */
    partialToUI(domain: Partial<TDomain>): Partial<TUI>;
    
    /**
     * Convert a partial UI model to a partial domain model
     * @param ui - The partial UI model to convert
     * @returns The partial domain model
     */
    partialToDomain(ui: Partial<TUI>): Partial<TDomain>;
  }
  
  /**
   * Interface for mappers that can handle arrays
   */
  export interface IArrayUIMapper<TDomain, TUI> extends IUIMapper<TDomain, TUI> {
    /**
     * Convert an array of domain models to UI models
     * @param domains - The array of domain models
     * @returns Array of UI models
     */
    arrayToUI(domains: TDomain[]): TUI[];
    
    /**
     * Convert an array of UI models to domain models
     * @param uis - The array of UI models
     * @returns Array of domain models
     */
    arrayToDomain(uis: TUI[]): TDomain[];
  }