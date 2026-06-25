/**
 * File: KittenPhotoWidget.tsx
 * Path: src/components/common/photos
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, Typography, Box, CircularProgress, Skeleton } from '@mui/material';
import { PatientPhotoDisplay } from '@/components/common/photos';
import { formatAge } from '@/features/analytics/types/growth';
import { usePatientRecord } from '@/features/patient-records/hooks/usePatientRecord';
import type { PatientId, PatientProfile } from '@/domain/patient';

interface KittenPhotoWidgetProps {
  /**
   * Patient ID or full patient object
   */
  patientId: PatientId | string | undefined;
  
  /**
   * Optional patient name (if known, prevents extra fetch)
   */
  patientName?: string;
  
  /**
   * Optional full patient data (if already loaded, prevents fetch)
   */
  patientData?: PatientProfile;
  
  /**
   * Optional className for additional styling
   */
  className?: string;
  
  /**
   * Optional click handler for the entire widget
   */
  onClick?: () => void;
  
  /**
   * Size of the photo
   * @default "medium"
   */
  photoSize?: 'small' | 'medium' | 'large';
}

/**
 * A reusable widget that displays a kitten's photo and age information
 */
export const KittenPhotoWidget: React.FC<KittenPhotoWidgetProps> = ({
  patientId,
  patientName,
  patientData,
  className = '',
  onClick,
  photoSize = 'medium'
}) => {
  if (!patientId) return null;
  
  // Add loading state to control initial render
  // Start with false if we don't have a patientId to prevent stuck loading
  const [initialLoading, setInitialLoading] = useState(!!patientId);
  
  // Material Design 3 styling will be handled through sx props
  
  // Only fetch patient data if not provided via props
  const shouldFetchPatient = !patientData && !!patientId;
  const { patient: fetchedPatient, isLoading } = usePatientRecord(shouldFetchPatient ? patientId : undefined);
  
  // Use provided patient data or fetched data
  const patient = patientData || fetchedPatient;
  
  // Calculate age to display if patient data is available - memoize to prevent recalculation
  const ageDisplay = useMemo(() => {
    if (!patient) return '';
    const age = Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24));
    return formatAge(age);
  }, [patient?.dateOfBirth]);
  
  // Use effect to handle the initial loading state
  useEffect(() => {
    // If we have patient data provided via props, never show loading
    if (patientData) {
      setInitialLoading(false);
      return;
    }
    
    // Reset loading state when patientId changes
    if (patientId) {
      setInitialLoading(true);
      
      // If we have patient data or loading is complete, end the initial loading phase
      if (patient || !isLoading) {
        // Add a small delay to ensure smooth transition
        const timer = setTimeout(() => {
          setInitialLoading(false);
        }, 50);
        
        return () => clearTimeout(timer);
      }
    } else {
      setInitialLoading(false);
    }
  }, [patient, isLoading, patientId, patientData]);
  
  // Add a safety timeout to prevent infinite loading state
  useEffect(() => {
    // Skip timeout if we have patient data via props
    if (!patientId || !initialLoading || patientData) return;
    
    // Force loading to end after 2 seconds max for better performance
    const safetyTimer = setTimeout(() => {
      console.warn('KittenPhotoWidget safety timeout triggered after 2 seconds for patient:', patientId);
      setInitialLoading(false);
    }, 2000);
    
    return () => clearTimeout(safetyTimer);
  }, [initialLoading, patientId, patientData]);

  // Get the photo dimensions based on size prop
  const getPhotoDimensions = () => {
    switch(photoSize) {
      case 'small':
        return { width: 40, height: 40 };
      case 'large':
        return { width: { xs: 96, md: 128 }, height: { xs: 96, md: 128 } };
      default: // medium
        return { width: { xs: 64, md: 80 }, height: { xs: 64, md: 80 } };
    }
  };
  
  return (
    <Card 
      variant="outlined"
      onClick={onClick}
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? {
          boxShadow: 2,
          transform: 'translateY(-1px)',
          transition: 'all 0.2s ease-in-out'
        } : {}
      }}
    >
      <CardContent sx={{ display: 'flex', alignItems: 'center', p: 2 }}>
        {/* Show Material Design 3 loading indicator during initial loading */}
        {initialLoading ? (
          <Box 
            sx={{
              ...getPhotoDimensions(),
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#f5f5f5',
              borderRadius: '50%',
              position: 'relative'
            }}
          >
            <Box
              sx={{
                width: photoSize === 'small' ? 16 : photoSize === 'large' ? 28 : 20,
                height: photoSize === 'small' ? 16 : photoSize === 'large' ? 28 : 20,
                borderRadius: '50%',
                backgroundColor: '#6750a4', // Material Design 3 primary color
                animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                '@keyframes pulse': {
                  '0%, 100%': {
                    opacity: 0.4,
                    transform: 'scale(0.8)'
                  },
                  '50%': {
                    opacity: 1,
                    transform: 'scale(1.1)'
                  }
                }
              }}
            />
          </Box>
        ) : (
          /* Patient photo */
          <Box sx={{ flexShrink: 0 }}>
            <PatientPhotoDisplay 
              patient={patient || patientId} // Pass the full patient object if available to prevent double-fetch
              size={photoSize}
              borderColor="none" // We'll use Material UI styling instead
              showPlaceholder={!initialLoading} // Don't show placeholder during initial load
              preload={true} // Force preloading in all cases
              showLoadingIndicator={false} // Prevent double loading indicator - we handle loading in the widget
            />
          </Box>
        )}
        
        {/* Patient details */}
        <Box sx={{ ml: 2, flexGrow: 1, minWidth: 0 }}>
          {initialLoading ? (
            <>
              {/* Name skeleton */}
              <Skeleton width={96} height={24} />
              {/* Age skeleton */}
              <Skeleton width={64} height={16} sx={{ mt: 1 }} />
            </>
          ) : (
            <>
              <Typography 
                variant="h6" 
                component="h3"
                sx={{ 
                  fontWeight: 500,
                  lineHeight: 1.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {patientName || patient?.name || 'Unknown Kitten'}
              </Typography>
              
              {ageDisplay && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontWeight: 500,
                    color: '#7c3aed', // Purple color for age display
                    mt: 0.5
                  }}
                >
                  {ageDisplay}
                </Typography>
              )}
            </>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default KittenPhotoWidget;