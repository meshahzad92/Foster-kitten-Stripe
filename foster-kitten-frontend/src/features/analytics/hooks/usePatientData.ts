/**
 * File: usePatientData.ts
 * Path: src/features/analytics/hooks
 */

// src/features/analytics/hooks/usePatientData.ts

import { useState, useEffect } from 'react';
import { weightAnalyticsService } from '@/api/services/analytics/WeightAnalyticsService';
import { stoolAnalyticsService } from '@/api/services/analytics/StoolAnalyticsService';
import { useAuth } from '../../auth/context/AuthContext';
import type { GrowthMetrics, StoolMetrics } from '@/domain/analytics';
import type { AnalyticsError } from '@/features/analytics/types/analytics';
import { createISO8601Date } from '@/domain/shared/DateType';
import { PatientId, createPatientId } from '@/domain/patient';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';

interface UsePatientDataResult {
    growthMetrics: GrowthMetrics | null;
    stoolMetrics: StoolMetrics | null;
    isLoading: boolean;
    error: AnalyticsError | null;
}

export const usePatientData = (patientId: string | PatientId): UsePatientDataResult => {
    const { currentUser } = useAuth();
    const [growthMetrics, setGrowthMetrics] = useState<GrowthMetrics | null>(null);
    const [stoolMetrics, setStoolMetrics] = useState<StoolMetrics | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<AnalyticsError | null>(null);

    useEffect(() => {
        if (!patientId || !currentUser) {
            setIsLoading(false);
            setGrowthMetrics(null);
            setStoolMetrics(null);
            if (!currentUser) {
                setError({
                    code: 'authentication',
                    message: 'User must be logged in to view patient data',
                    timestamp: createISO8601Date(new Date().toISOString())
                });
            }
            return;
        }

        const abortController = new AbortController();
        const domainPatientId = typeof patientId === 'string' 
            ? createPatientId(patientId) 
            : patientId;

        const fetchData = async () => {
            try {
                setIsLoading(true);
                setError(null);

                // Check if this is the example patient
                if (isExamplePatient(domainPatientId)) {
                    // Return mock data for example patient
                    const today = new Date();
                    const birthDate = new Date();
                    birthDate.setDate(today.getDate() - 42); // 6 weeks old
                    
                    const mockGrowthMetrics: GrowthMetrics = {
                        patientInfo: {
                            id: domainPatientId,
                            name: 'Example Kitten',
                            startDate: createISO8601Date(new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString()),
                            dob: createISO8601Date(birthDate.toISOString()),
                            ageInDays: 42,
                        },
                        weightData: {
                            lastWeight: 850,
                            lastWeightDate: createISO8601Date(new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()),
                            averageChange: 15,
                            previousWeights: [
                                { date: createISO8601Date(new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()), weight: 850 },
                                { date: createISO8601Date(new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString()), weight: 805 },
                                { date: createISO8601Date(new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString()), weight: 750 }
                            ]
                        },
                        measurementQuality: {
                            totalRecords: 7,
                            averageMeasurementGap: 1.4,
                            lastMeasurementAge: 7,
                            daysTracked: 14
                        }
                    };
                    
                    const mockStoolMetrics: StoolMetrics = {
                        entries: [
                            {
                                id: 'example-stool-1',
                                patientId: domainPatientId,
                                date: createISO8601Date(new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString()),
                                time: '14:00',
                                type: 'stool',
                                consistency: 3,
                                color: 'brown',
                                quantity: 'medium',
                                stoolNotes: 'Normal healthy stool',
                                isNew: false,
                                createdAt: createISO8601Date(new Date().toISOString()),
                                updatedAt: createISO8601Date(new Date().toISOString())
                            } as StoolEntry,
                            {
                                id: 'example-stool-2',
                                patientId: domainPatientId,
                                date: createISO8601Date(new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString()),
                                time: '10:30',
                                type: 'stool',
                                consistency: 6,
                                color: 'yellow',
                                quantity: 'small',
                                stoolNotes: 'Soft consistency, monitoring closely',
                                isNew: false,
                                createdAt: createISO8601Date(new Date().toISOString()),
                                updatedAt: createISO8601Date(new Date().toISOString())
                            } as StoolEntry,
                            {
                                id: 'example-stool-3',
                                patientId: domainPatientId,
                                date: createISO8601Date(new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString()),
                                time: '16:45',
                                type: 'stool',
                                consistency: 2,
                                color: 'brown',
                                quantity: 'medium',
                                stoolNotes: 'Firmer consistency, well-formed',
                                isNew: false,
                                createdAt: createISO8601Date(new Date().toISOString()),
                                updatedAt: createISO8601Date(new Date().toISOString())
                            } as StoolEntry
                        ],
                        lastEntry: {
                            id: 'example-stool-1',
                            patientId: domainPatientId,
                            date: createISO8601Date(new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString()),
                            time: '14:00',
                            type: 'stool',
                            consistency: 3,
                            color: 'brown',
                            quantity: 'medium',
                            stoolNotes: 'Normal healthy stool',
                            isNew: false,
                            createdAt: createISO8601Date(new Date().toISOString()),
                            updatedAt: createISO8601Date(new Date().toISOString())
                        } as StoolEntry,
                        measurementQuality: {
                            totalRecords: 5,
                            averageMeasurementGap: 2.8,
                            lastMeasurementAge: 2,
                            daysTracked: 10
                        }
                    };
                    
                    setGrowthMetrics(mockGrowthMetrics);
                    setStoolMetrics(mockStoolMetrics);
                    setIsLoading(false);
                    return;
                }

                // Initialize specialized services
                await Promise.all([
                    weightAnalyticsService.initialize(),
                    stoolAnalyticsService.initialize()
                ]);

                // Use the specialized services directly instead of analyticsService
                const [growthResponse, stoolResponse] = await Promise.all([
                    weightAnalyticsService.getPatientGrowthMetrics(currentUser.uid, domainPatientId),
                    stoolAnalyticsService.getPatientStoolMetrics(currentUser.uid, domainPatientId)
                ]);

                if (growthResponse.error) {
                    throw growthResponse.error;
                }
                
                if (growthResponse.data) {
                    const typedGrowthMetrics: GrowthMetrics = {
                        ...growthResponse.data,
                        patientInfo: {
                            ...growthResponse.data.patientInfo,
                            startDate: createISO8601Date(growthResponse.data.patientInfo.startDate),
                            dob: createISO8601Date(growthResponse.data.patientInfo.dob),
                            dateEnded: growthResponse.data.patientInfo.dateEnded 
                                ? createISO8601Date(growthResponse.data.patientInfo.dateEnded)
                                : undefined,
                            id: domainPatientId
                        },
                        weightData: {
                            ...growthResponse.data.weightData,
                            previousWeights: growthResponse.data.weightData.previousWeights.map(entry => ({
                                date: createISO8601Date(entry.date),
                                weight: entry.weight
                            }))
                        }
                    };
                    
                    setGrowthMetrics(typedGrowthMetrics);
                }

                if (stoolResponse.error) {
                    throw stoolResponse.error;
                }
                
                if (stoolResponse.data) {
                    const typedStoolMetrics: StoolMetrics = {
                        entries: stoolResponse.data.entries.map(entry => ({
                            ...entry,
                            date: createISO8601Date(entry.date),
                            patientId: domainPatientId,
                            type: 'stool',
                            time: entry.time || '00:00',
                            isNew: false,
                            createdAt: createISO8601Date(new Date().toISOString()),
                            updatedAt: createISO8601Date(new Date().toISOString())
                        } as StoolEntry)),
                        lastEntry: stoolResponse.data.lastEntry && {
                            ...stoolResponse.data.lastEntry,
                            date: createISO8601Date(stoolResponse.data.lastEntry.date),
                            patientId: domainPatientId,
                            type: 'stool',
                            time: stoolResponse.data.lastEntry.time || '00:00',
                            isNew: false,
                            createdAt: createISO8601Date(new Date().toISOString()),
                            updatedAt: createISO8601Date(new Date().toISOString())
                        } as StoolEntry | null,
                        measurementQuality: stoolResponse.data.measurementQuality
                    };
                    
                    setStoolMetrics(typedStoolMetrics);
                }

            } catch (err) {
                // Don't set error state if the request was aborted
                if (err instanceof Error && err.name === 'AbortError') {
                    return;
                }
                console.error('Error fetching patient data:', err);
                setError({
                    code: 'fetch',
                    message: err instanceof Error ? err.message : 'Failed to load patient data',
                    timestamp: createISO8601Date(new Date().toISOString())
                });
            } finally {
                if (!abortController.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        fetchData();
        
        // Cleanup function to abort requests when component unmounts or dependencies change
        return () => {
            abortController.abort();
        };
    }, [patientId, currentUser]);

    return { growthMetrics, stoolMetrics, isLoading, error };
};