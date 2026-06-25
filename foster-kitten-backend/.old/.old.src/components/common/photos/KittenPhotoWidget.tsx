/**
 * File: KittenPhotoWidget.tsx
 * Path: src/components/common/photos
 */

import React, { useState, useEffect } from 'react';
import { PatientPhotoDisplay } from '@/components/common/photos';
import { formatAge } from '@/features/analytics/types/growth';
import { usePatientRecord } from '@/features/patient-records/hooks/usePatientRecord';
import type { PatientId } from '@/domain/patient';

// Import shadcn UI components
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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
  className = '',
  onClick,
  photoSize = 'medium'
}) => {
  if (!patientId) return null;
  
  // Add loading state to control initial render
  const [initialLoading, setInitialLoading] = useState(true);
  
  // Get full patient data to display age
  const { patient, isLoading } = usePatientRecord(patientId);
  
  // Calculate age to display if patient data is available
  const age = patient ? 
    Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24)) : 
    null;
  
  const ageDisplay = age !== null ? formatAge(age) : '';
  
  // Use effect to handle the initial loading state
  useEffect(() => {
    // If we have patient data or loading is complete, end the initial loading phase
    if (patient || !isLoading) {
      // Add a small delay to ensure smooth transition
      const timer = setTimeout(() => {
        setInitialLoading(false);
      }, 50);
      
      return () => clearTimeout(timer);
    }
  }, [patient, isLoading]);

  // Get the photo dimensions based on size prop
  const getPhotoDimensions = () => {
    switch(photoSize) {
      case 'small':
        return 'w-10 h-10';
      case 'large':
        return 'w-24 h-24 md:w-32 md:h-32';
      default: // medium
        return 'w-16 h-16 md:w-20 md:h-20';
    }
  };
  
  return (
    <Card 
      className={cn(
        "border-2 border-purple-200 shadow-sm",
        onClick ? "cursor-pointer" : "",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="flex items-center p-4">
        {/* Show a skeleton loader during initial loading */}
        {initialLoading ? (
          <Skeleton className={cn(
            "rounded-full border-2 border-purple-200",
            getPhotoDimensions()
          )} />
        ) : (
          /* Patient photo with purple border - only show once initial data is loaded */
          <PatientPhotoDisplay 
            patient={patientId}
            size={photoSize}
            borderColor="none" // We'll use the container's border instead
            className="border-2 border-purple-200"
            showPlaceholder={!initialLoading} // Don't show placeholder during initial load
          />
        )}
        
        {/* Patient details */}
        <div className="ml-4">
          {initialLoading ? (
            <>
              {/* Name skeleton */}
              <Skeleton className="h-6 w-24" />
              {/* Age skeleton */}
              <Skeleton className="h-4 w-16 mt-2" />
            </>
          ) : (
            <>
              <h3 className="text-lg font-medium text-foreground">
                {patientName || patient?.name || 'Unknown Kitten'}
              </h3>
              
              {ageDisplay && (
                <p className="text-sm text-purple-600 font-medium dark:text-purple-400">
                  {ageDisplay}
                </p>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default KittenPhotoWidget;