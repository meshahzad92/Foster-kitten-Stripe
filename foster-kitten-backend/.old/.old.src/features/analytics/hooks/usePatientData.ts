/**
 * File: usePatientData.ts
 * Path: src/features/analytics/hooks
 */

// src/features/analytics/hooks/usePatientData.ts

import { useState, useEffect } from 'react';
import { analyticsService } from '@/api/services/analytics/AnalyticsService';
import { useAuth } from '../../auth/context/AuthContext';
import type { GrowthMetrics, StoolMetrics } from '@/domain/analytics';
import type { AnalyticsError } from '@/features/analytics/types/analytics';
import { createISO8601Date } from '@/domain/shared/DateType';
import { PatientId, createPatientId } from '@/domain/patient';
import type { StoolEntry } from '@/domain/progress/stool/stool.types';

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

        const domainPatientId = typeof patientId === 'string' 
            ? createPatientId(patientId) 
            : patientId;

        const fetchData = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const [growthResponse, stoolResponse] = await Promise.all([
                    analyticsService.getPatientGrowthMetrics(currentUser.uid, domainPatientId),
                    analyticsService.getPatientStoolMetrics(currentUser.uid, domainPatientId)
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
                console.error('Error fetching patient data:', err);
                setError({
                    code: 'fetch',
                    message: err instanceof Error ? err.message : 'Failed to load patient data',
                    timestamp: createISO8601Date(new Date().toISOString())
                });
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [patientId, currentUser]);

    return { growthMetrics, stoolMetrics, isLoading, error };
};