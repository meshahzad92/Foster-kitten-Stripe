/**
 * File: CaregiverInfoSection.tsx
 * Path: src/features/caregiver/components/sections
 */

import React, { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CaregiverInfoForm } from '@/features/caregiver/components/sections/forms/CaregiverInfoForm';
import { CaregiverInfoView } from '@/features/caregiver/components/sections/views/CaregiverInfoView';
import { CheckCircle, Pencil, X, UserCircle } from 'lucide-react';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';

// Define PhotoAdjustments type similar to PatientInfoSection
type PhotoAdjustments = {
  scale: number;
  position: { x: number; y: number };
};

interface CaregiverInfoSectionProps {
  profile: CaregiverProfileUI;
  isSaving: boolean;
  onFieldUpdate: (updates: Partial<CaregiverProfileUI>) => void;
}

export const CaregiverInfoSection: React.FC<CaregiverInfoSectionProps> = ({
  profile,
  isSaving,
  onFieldUpdate
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<{ saveChanges: () => void }>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handlePhotoUpdate(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Photo update directly saves because it's a complex process
  const handlePhotoUpdate = async (file: File, adjustments?: PhotoAdjustments) => {
    setIsUploading(true);
    try {
      // Example implementation - replace with actual photo upload logic
      const photoData = {
        url: URL.createObjectURL(file),
        path: `caregivers/${profile.id}/photos/${file.name}`,
        uploadedAt: new Date().toISOString().split('T')[0],
        adjustments
      };
      
      onFieldUpdate({ photo: photoData });
    } catch (error) {
      console.error('Error uploading photo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // Placeholder for photo delete - implement actual photo delete logic
  const handlePhotoDelete = async () => {
    setIsUploading(true);
    try {
      onFieldUpdate({ photo: undefined });
    } catch (error) {
      console.error('Error deleting photo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // Field changes go directly to the onFieldUpdate when Done is clicked
  const handleFieldChanges = (updates: Partial<CaregiverProfileUI>) => {
    console.log('Form changes saved to parent:', updates);
    onFieldUpdate(updates);
  };

  // Save changes to backend when "Done" is clicked
  const handleDoneClick = () => {
    console.log('handleDoneClick called');
    
    // Save form changes directly via the callback
    if (formRef.current) {
      console.log('Calling saveChanges on form');
      formRef.current.saveChanges();
    }
    
    // Exit edit mode
    setIsEditing(false);
  };

  // Cancel editing without saving changes
  const handleCancelClick = () => {
    setIsEditing(false);
  };

  return (
    <Card className="border-2 border-purple-200 shadow-sm overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100 flex flex-row justify-between items-center">
        <CardTitle className="text-lg font-medium text-purple-800">Caregiver Information</CardTitle>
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
      </CardHeader>
      
      <CardContent className="p-4">
        {/* Photo placeholder - could be implemented later */}
        <div className="flex justify-center mb-6">
          <div className="h-24 w-24 rounded-full bg-purple-100 flex items-center justify-center">
            <UserCircle className="h-16 w-16 text-purple-400" />
          </div>
        </div>

        {isEditing ? (
          <CaregiverInfoForm
            profile={profile}
            onFieldUpdate={handleFieldChanges}
            isSaving={isSaving}
            ref={formRef}
          />
        ) : (
          <CaregiverInfoView profile={profile} />
        )}
      </CardContent>
      
      {isEditing && (
        <CardFooter className="flex justify-end gap-3 bg-gray-50 border-t border-gray-100 py-3">
          <Button
            variant="outline"
            onClick={handleCancelClick}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            variant="green"
            onClick={handleDoneClick}
            disabled={isSaving}
            className="gap-1"
          >
            <CheckCircle className="w-4 h-4" />
            Done
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};