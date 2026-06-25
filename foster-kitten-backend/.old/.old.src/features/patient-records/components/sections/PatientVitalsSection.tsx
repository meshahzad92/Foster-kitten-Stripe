/**
 * File: PatientVitalsSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useEffect, useState } from 'react';
import { usePatientVitals } from '../../hooks/usePatientVitals';
import { usePatientRecord } from '../../hooks/usePatientRecord';
import { formatAge } from '@/features/analytics/types/growth';
import type { PatientId } from '@/domain/patient';
import type { PatientVitalsSectionProps } from '../../types/vitals';
import type { RuleEvaluation } from '@/features/analytics/rules/types';

// Import shadcn UI components
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  AlertTriangle, 
  Scale, 
  Calendar, 
  ChevronDown, 
  ChevronRight,
  HeartPulse
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";

export const PatientVitalsSection: React.FC<PatientVitalsSectionProps> = ({
  patientId,
  className = '',
  theme = 'amber'
}) => {
  const [isOpen, setIsOpen] = useState(true);
  
  // Get patient data
  const { patient } = usePatientRecord(patientId.valueOf());
  
  // Get vitals data
  const { vitals, isLoading, error } = usePatientVitals(patient);
  
  // Keep track of previous vitals to prevent flashing
  const [previousVitals, setPreviousVitals] = useState(vitals);
  
  // Update previousVitals when vitals change and aren't loading
  useEffect(() => {
    if (vitals && !isLoading) {
      setPreviousVitals(vitals);
    }
  }, [vitals, isLoading]);
  
  // Use the previous vitals when loading to prevent flashing
  const displayVitals = isLoading ? previousVitals : vitals;

  // Format date for display
  const formatDate = (date: string | null) => {
    if (!date) return 'Unknown';
    
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  // Render the collapsed content
  const renderCollapsedContent = () => (
    <div className="text-sm text-amber-700 py-0.5">
      {displayVitals ? 
        `${displayVitals.weight || '?'} oz (${formatDate(displayVitals.weightDate)})` : 
        'Loading vitals...'
      }
    </div>
  );

  return (
    <div className={className}>
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="w-full rounded-lg border-2 border-amber-300 shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-b border-amber-200">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-amber-600" />
            <h3 className="text-lg font-medium text-amber-800">Age & Weight</h3>
          </div>
          
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="p-1 text-amber-700 hover:bg-amber-100/50">
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
        </div>
        
        {/* Display collapsed content if the section is closed */}
        {!isOpen && (
          <div className="px-4 pb-4 pt-0">
            {renderCollapsedContent()}
          </div>
        )}
        
        <CollapsibleContent>
          <div className="bg-gradient-to-b from-amber-50/30 to-white p-4">
            <Card className="border border-amber-200 bg-white shadow-sm">
              <CardContent className="p-4 space-y-4">
                {error ? (
                  <Alert variant="destructive" className="border-2 border-red-200 bg-red-50/50">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                      Unable to load vital statistics: {error.message}
                    </AlertDescription>
                  </Alert>
                ) : isLoading && !displayVitals ? (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[200px]" />
                        <Skeleton className="h-4 w-[150px]" />
                      </div>
                    </div>
                  </div>
                ) : displayVitals ? (
                  <div className="space-y-6 transition-opacity duration-300" 
                    style={{ opacity: isLoading ? 0.7 : 1 }}
                  >
                    {/* Primary stats */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Weight stat card */}
                      <div className="flex flex-col space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Scale className="h-4 w-4 text-amber-600" />
                          <span className="text-sm font-medium text-amber-700">Weight</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <Badge variant="outline" className="text-base font-semibold bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 px-3 py-1.5 text-amber-800">
                            {displayVitals.weight ? `${displayVitals.weight} oz` : "Not recorded"}
                          </Badge>
                          {displayVitals.weightDate && (
                            <span className="text-xs text-amber-600">
                              ({formatDate(displayVitals.weightDate)})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Age stat card */}
                      <div className="flex flex-col space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-amber-600" />
                          <span className="text-sm font-medium text-amber-700">Age</span>
                        </div>
                        <div>
                          <Badge variant="outline" className="text-base font-semibold bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 px-3 py-1.5 text-amber-800">
                            {formatAge(displayVitals.ageInDays)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    {/* Alerts section */}
                    {displayVitals.weightAlerts && displayVitals.weightAlerts.length > 0 && (
                      <div className="space-y-2">
                        {displayVitals.weightAlerts.map((alert: RuleEvaluation, index: number) => (
                          <Alert 
                            key={`${alert.ruleId}-${index}`} 
                            variant="default" 
                            className="border-2 border-teal-200 bg-gradient-to-r from-teal-50/70 to-cyan-50/70 text-teal-800 shadow-sm"
                          >
                            <AlertTriangle className="h-4 w-4 text-teal-600" />
                            <AlertDescription className="text-sm">
                              {alert.message}
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    )}
                    

                  </div>
                ) : (
                  <div className="text-center py-4 text-teal-600">
                    <p>No vital statistics available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export default PatientVitalsSection;