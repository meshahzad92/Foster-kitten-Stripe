/**
 * File: ProgressService_DEPRECATED.ts
 * Path: src/api/services/progress
 */

// src/api/services/progress/ProgressService.ts

import { BaseService } from '@/api/services/common/BaseService';
import type { GrowthEntry } from '@/domain/progress/weight/weight.types';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';
import type { ProgressEntryUI, GrowthEntryUI, StoolEntryUI } from '@/types/core/progress';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import { weightService } from '@/api/services/weight/WeightService';
import { stoolService } from '@/api/services/stool/StoolService';
import { isGrowthEntryUI, isStoolEntryUI } from '@/features/progress/utils/common/typeUtils';

// For backward compatibility, temporarily define a union type
// TODO(PROG-001): Remove this union type once migration is complete
type ProgressEntry = GrowthEntry | StoolEntry;

export class ProgressError extends Error {
    name: string;
    code: string;
    timestamp: ISO8601Date;
    context?: Record<string, unknown>;
    originalError?: unknown;

    constructor(
        message: string,
        code: string,
        timestamp: ISO8601Date,
        originalError?: unknown
    ) {
        super(message);
        this.message = message; // Explicitly initialize message property
        this.code = `PROGRESS_${code}`;
        this.timestamp = timestamp;
        this.name = 'ProgressError';
        this.originalError = originalError;
    }
}

/**
 * Orchestrator service for progress entries
 * Delegates to specialized services for specific entry types
 * 
 * @deprecated This service uses a combined approach for both growth and stool entries.
 * Clients should use the specialized services directly:
 * - weightService for weight/growth entries
 * - stoolService for stool entries
 * See issue PROG-001 for migration details.
 */
export class ProgressService extends BaseService {
    private static instance: ProgressService;

    private constructor() {
        super('ProgressService');
    }

    static getInstance(): ProgressService {
        if (!ProgressService.instance) {
            ProgressService.instance = new ProgressService();
        }
        return ProgressService.instance;
    }

    public async healthCheck(): Promise<boolean> {
        try {
            // Check health of both specialized services
            const weightHealthy = await weightService.healthCheck();
            const stoolHealthy = await stoolService.healthCheck();
            
            return weightHealthy && stoolHealthy;
        } catch (error) {
            console.error('Progress health check failed:', error);
            return false;
        }
    }

    protected async initializeService(): Promise<void> {
        try {
            // Initialize both specialized services
            await Promise.all([
                weightService.initialize(),
                stoolService.initialize()
            ]);
            
            this.initialized = true;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    protected handleError(error: unknown): ProgressError {
        const timestamp = createISO8601Date(new Date().toISOString());
        if (error instanceof Error) {
            return new ProgressError(error.message, error.name, timestamp, error);
        }
        return new ProgressError(String(error), 'UNKNOWN_ERROR', timestamp);
    }

    /**
     * Add a new entry - delegates to the appropriate service based on entry type
     * @deprecated Use specialized services directly:
     * - weightService.addEntry() for weight entries
     * - stoolService.addEntry() for stool entries
     */
    public async addEntry(
        userId: string, 
        patientId: string, 
        data: Partial<ProgressEntryUI>
    ): Promise<ProgressEntryUI> {
        this.ensureInitialized();

        try {
            // Determine which service to use based on entry type
            if (data.type === 'growth') {
                // Use type assertion to handle the type conversion
                return await weightService.addEntry(userId, patientId, data as Partial<GrowthEntryUI>);
            } else if (data.type === 'stool') {
                // Use type assertion to handle the type conversion
                return await stoolService.addEntry(userId, patientId, data as Partial<StoolEntryUI>);
            } else {
                throw new ProgressError(
                    'Invalid or missing entry type',
                    'INVALID_TYPE',
                    createISO8601Date(new Date().toISOString())
                );
            }
        } catch (error) {
            // Re-throw any errors from the specialized services
            throw error;
        }
    }

    /**
     * Get all entries for a patient - combines entries from both services
     * @deprecated Use specialized services directly:
     * - weightService.getEntries() for weight entries
     * - stoolService.getEntries() for stool entries
     * If you need combined entries, consider using Promise.all with both services
     */
    public async getPatientEntries(
        userId: string,
        patientId: PatientId,
        options?: {
            startDate?: ISO8601Date;
            endDate?: ISO8601Date;
            type?: 'growth' | 'stool';
        }
    ): Promise<ProgressEntryUI[]> {
        this.ensureInitialized();
    
        try {
            // If type is specified, delegate to the specific service
            if (options?.type === 'growth') {
                return await weightService.getEntries(userId, patientId, options);
            } else if (options?.type === 'stool') {
                return await stoolService.getEntries(userId, patientId, options);
            }
            
            // Otherwise, fetch entries from both services and combine them
            const [growthEntries, stoolEntries] = await Promise.all([
                weightService.getEntries(userId, patientId, options),
                stoolService.getEntries(userId, patientId, options)
            ]);
            
            // Combine and sort by date (newest first) and time
            const allEntries: ProgressEntryUI[] = [...growthEntries, ...stoolEntries];
            allEntries.sort((a, b) => {
                const dateCompare = b.date.localeCompare(a.date);
                if (dateCompare !== 0) return dateCompare;
                return b.time.localeCompare(a.time);
            });
    
            return allEntries;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Update an entry - delegates to the appropriate service based on entry type
     * @deprecated Use specialized services directly:
     * - weightService.updateEntry() for weight entries
     * - stoolService.updateEntry() for stool entries
     */
    public async updateEntry(
        userId: string,
        patientId: PatientId,
        entryId: string,
        updates: Partial<ProgressEntryUI>
    ): Promise<void> {
        this.ensureInitialized();
    
        try {
            // We need to use type guards and type assertions
            if (updates.type === 'growth') {
                // Use explicit type assertion
                await weightService.updateEntry(
                    userId, 
                    patientId, 
                    entryId, 
                    updates as Partial<GrowthEntryUI>
                );
            } else if (updates.type === 'stool') {
                // Use explicit type assertion
                await stoolService.updateEntry(
                    userId, 
                    patientId, 
                    entryId, 
                    updates as Partial<StoolEntryUI>
                );
            } else {
                // If type is missing, we need to determine it from existing data
                const allEntries = await this.getPatientEntries(userId, patientId);
                const existingEntry = allEntries.find(entry => entry.id === entryId);
                
                if (!existingEntry) {
                    throw new ProgressError(
                        'Entry not found',
                        'NOT_FOUND',
                        createISO8601Date(new Date().toISOString())
                    );
                }
                
                if (existingEntry.type === 'growth') {
                    await weightService.updateEntry(
                        userId, 
                        patientId, 
                        entryId, 
                        { ...updates, type: 'growth' } as Partial<GrowthEntryUI>
                    );
                } else if (existingEntry.type === 'stool') {
                    await stoolService.updateEntry(
                        userId, 
                        patientId, 
                        entryId, 
                        { ...updates, type: 'stool' } as Partial<StoolEntryUI>
                    );
                }
            }
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Delete an entry - must first determine which service to use
     * @deprecated Use specialized services directly:
     * - weightService.deleteEntry() for weight entries
     * - stoolService.deleteEntry() for stool entries
     */
    public async deleteEntry(
        userId: string,
        patientId: PatientId,
        entryId: string
    ): Promise<void> {
        this.ensureInitialized();

        try {
            // We need to determine the entry type by fetching all entries
            const allEntries = await this.getPatientEntries(userId, patientId);
            const existingEntry = allEntries.find(entry => entry.id === entryId);
            
            if (!existingEntry) {
                throw new ProgressError(
                    'Entry not found',
                    'NOT_FOUND',
                    createISO8601Date(new Date().toISOString())
                );
            }
            
            // Delegate to the appropriate service
            if (existingEntry.type === 'growth') {
                await weightService.deleteEntry(userId, patientId, entryId);
            } else if (existingEntry.type === 'stool') {
                await stoolService.deleteEntry(userId, patientId, entryId);
            }
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Subscribe to all entry types
     * Combines subscriptions from both services
     * @deprecated Use specialized services directly:
     * - weightService.subscribeToEntries() for weight entries
     * - stoolService.subscribeToEntries() for stool entries
     * If you need combined entries, consider subscribing to both services separately
     */
    public subscribeToEntries(
        userId: string,
        patientId: PatientId,
        callback: (entries: ProgressEntryUI[]) => void,
        onError?: (error: Error) => void
    ): () => void {
        this.ensureInitialized();
        
        // Track the latest entries from each service
        let latestGrowthEntries: GrowthEntryUI[] = [];
        let latestStoolEntries: StoolEntryUI[] = [];
        
        // Subscribe to both services
        const unsubscribeWeight = weightService.subscribeToEntries(
            userId,
            patientId,
            (entries) => {
                latestGrowthEntries = entries;
                // Combine and notify
                const combinedEntries: ProgressEntryUI[] = [...latestGrowthEntries, ...latestStoolEntries];
                combinedEntries.sort((a, b) => {
                    const dateCompare = b.date.localeCompare(a.date);
                    if (dateCompare !== 0) return dateCompare;
                    return b.time.localeCompare(a.time);
                });
                callback(combinedEntries);
            },
            onError
        );
        
        const unsubscribeStool = stoolService.subscribeToEntries(
            userId,
            patientId,
            (entries) => {
                latestStoolEntries = entries;
                // Combine and notify
                const combinedEntries: ProgressEntryUI[] = [...latestGrowthEntries, ...latestStoolEntries];
                combinedEntries.sort((a, b) => {
                    const dateCompare = b.date.localeCompare(a.date);
                    if (dateCompare !== 0) return dateCompare;
                    return b.time.localeCompare(a.time);
                });
                callback(combinedEntries);
            },
            onError
        );
        
        // Return a function that unsubscribes from both
        return () => {
            unsubscribeWeight();
            unsubscribeStool();
        };
    }
}

/**
 * @deprecated Use weightService or stoolService directly based on your needs.
 * See issue PROG-001 for migration details.
 */
export const progressService = ProgressService.getInstance();

// Initialize the service in the background
(async () => {
  try {
    await progressService.initialize();
  } catch (error) {
    console.error('Failed to initialize ProgressService:', error);
  }
})();