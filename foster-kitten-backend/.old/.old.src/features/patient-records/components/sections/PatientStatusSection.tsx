/**
 * File: PatientStatusSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState, useEffect } from 'react';
import { PatientStatusForm } from '@/features/patient-records/components/sections/forms/PatientStatusForm';
import { PatientStatusView } from '@/features/patient-records/components/sections/views/PatientStatusView';
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, ChevronDown, ChevronRight, Pencil, X } from 'lucide-react';
import type { PatientProfile, DischargeReason, ISO8601Date } from '@/domain/patient';

interface PatientStatusSectionProps {
  patient: PatientProfile;
  onUpdateStatus: (updates: {
    status: PatientProfile['status'];
    discharge?: {
      date: string;
      reason: DischargeReason;
      notes?: string;
    };
  }) => Promise<void>;
  isUpdating: boolean;
  className?: string;
}

export const PatientStatusSection: React.FC<PatientStatusSectionProps> = ({
  patient,
  onUpdateStatus,
  isUpdating,
  className
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [localPatient, setLocalPatient] = useState<PatientProfile>(patient);

  // Update local patient when prop changes
  useEffect(() => {
    setLocalPatient(patient);
  }, [patient]);

  // Wrapper for status updates to update local state
  const handleUpdateStatus = async (updates: {
    status: PatientProfile['status'];
    discharge?: {
      date: string;
      reason: DischargeReason;
      notes?: string;
    };
  }) => {
    try {
      // Update local state immediately for responsive UI
      setLocalPatient(prev => {
        const updatedPatient = {
          ...prev,
          status: updates.status
        };
        
        // Handle discharge explicitly for both cases
        if (updates.status === 'active') {
          // When setting to active, ensure discharge is completely removed
          delete updatedPatient.discharge;
        } else {
          // When setting to non-active, ensure discharge data is properly set
          updatedPatient.discharge = {
            ...(prev.discharge || {}),
            date: updates.discharge?.date as ISO8601Date || prev.discharge?.date || '' as ISO8601Date,
            reason: updates.discharge?.reason || prev.discharge?.reason || 'other',
            finalAssessment: {
              notes: updates.discharge?.notes || prev.discharge?.finalAssessment?.notes || ''
            }
          };
        }
        
        return updatedPatient;
      });
      
      // Call the actual update function
      await onUpdateStatus(updates);
      setIsEditing(false);
    } catch (error) {
      // If there's an error, revert to original state
      setLocalPatient(patient);
      console.error('Error updating status:', error);
    }
  };

  // Content to show when collapsed
  const renderCollapsedContent = () => {
    const statusDisplay = {
      active: { label: 'Active', color: 'text-emerald-600' },
      completed: { label: 'Completed', color: 'text-blue-600' },
      archived: { label: 'Archived', color: 'text-gray-600' }
    };

    return (
      <div className="text-sm text-purple-700">
        Status: <span className={statusDisplay[localPatient.status].color}>{statusDisplay[localPatient.status].label}</span>
        {localPatient.discharge && ` - ${localPatient.discharge.reason.charAt(0).toUpperCase() + localPatient.discharge.reason.slice(1)}`}
      </div>
    );
  };

  return (
    <div className={className}>
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="w-full rounded-lg border-2 border-purple-300 shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 border-b border-purple-200">
          <h3 className="text-lg font-medium text-purple-800">Patient Status</h3>
          
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-1 text-purple-700 hover:bg-purple-100/50"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? (
                <X className="h-5 w-5" />
              ) : (
                <Pencil className="h-5 w-5" />
              )}
            </Button>
            
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="p-1 text-purple-700 hover:bg-purple-100/50">
                {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>
        
        {/* Display collapsed content if the section is closed */}
        {!isOpen && (
          <div className="px-4 pb-4 pt-0">
            {renderCollapsedContent()}
          </div>
        )}
        
        <CollapsibleContent>
          <div className="bg-white p-4">
            {isEditing ? (
              <Card className="border-purple-200">
                <CardContent className="p-6">
                  <PatientStatusForm
                    patient={localPatient}
                    onUpdateStatus={handleUpdateStatus}
                    isUpdating={isUpdating}
                    onCancel={() => setIsEditing(false)}
                  />
                  <div className="flex justify-end mt-4">
                    <Button
                      type="submit"
                      form="status-form" 
                      disabled={isUpdating}
                      variant="purple"
                      className="bg-purple-600 text-white border-purple-700 hover:bg-purple-700"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Done
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <PatientStatusView patient={localPatient} />
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};