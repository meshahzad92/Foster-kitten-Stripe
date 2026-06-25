/**
 * File: PatientInfoSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState, useEffect } from 'react';
import { PatientInfoForm } from '@/features/patient-records/components/sections/forms/PatientInfoForm';
import { PatientInfoView } from '@/features/patient-records/components/sections/views/PatientInfoView';
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, ChevronDown, ChevronRight, Pencil, X } from 'lucide-react';
import type { PatientProfile } from '@/domain/patient';

interface PatientInfoSectionProps {
  patient: PatientProfile;
  isSaving: boolean;
  onFieldUpdate: (field: keyof PatientProfile, value: unknown) => Promise<void>;
  className?: string;
}

export const PatientInfoSection: React.FC<PatientInfoSectionProps> = ({
  patient,
  isSaving,
  onFieldUpdate,
  className
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isEditing, setIsEditing] = useState(patient.id.valueOf().toString().startsWith('temp-'));
  const [localPatient, setLocalPatient] = useState<PatientProfile>(patient);

  // Update local patient state when patient prop changes
  useEffect(() => {
    setLocalPatient(patient);
  }, [patient]);

  // Handle field updates to update local state immediately
  const handleFieldUpdate = async (field: keyof PatientProfile, value: unknown) => {
    // First update local state for immediate UI feedback
    setLocalPatient(prev => {
      if (field === 'name' || field === 'dateOfBirth') {
        return {
          ...prev,
          [field]: value
        };
      } else if (field === 'intake') {
        return {
          ...prev,
          intake: {
            ...prev.intake,
            ...(value as any)
          }
        };
      }
      return prev;
    });

    // Then update backend
    await onFieldUpdate(field, value);
  };

  // Handle Done button click
  const handleDoneClick = () => {
    setIsEditing(false);
  };

  // Content to show when collapsed
  const renderCollapsedContent = () => (
    <div className="text-sm text-purple-700">
      {localPatient.name}, {localPatient.intake.initialAssessment.sex}
      {localPatient.intake.initialAssessment.breed ? `, ${localPatient.intake.initialAssessment.breed}` : ''}
    </div>
  );

  return (
    <div className={className}>
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="w-full rounded-lg border-2 border-purple-300 shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 border-b border-purple-200">
          <h3 className="text-lg font-medium text-purple-800">Patient Information</h3>
          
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
            {/* Info Section */}
            {isEditing ? (
              <Card className="border-purple-200">
                <CardContent className="p-6">
                  <PatientInfoForm
                    patient={localPatient}
                    onFieldUpdate={handleFieldUpdate}
                    isSaving={isSaving}
                  />
                  <div className="flex justify-end mt-4">
                    <Button
                      onClick={handleDoneClick}
                      disabled={isSaving}
                      className="bg-purple-600 text-white hover:bg-purple-700 flex items-center"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Done
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <PatientInfoView patient={localPatient} />
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};