/**
 * File: MedicationsSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, Typography } from "@mui/material";
import { Button, TextField } from "@mui/material";
import { Plus, X, Pill } from "lucide-react";
import { Chip } from '@mui/material';
import { ThemedSection } from './ThemedSection';
import { getSectionClasses } from '@/lib/theme';
import { useMedications } from '@/features/patient-records/hooks/useMedications';

interface MedicationsSectionProps {
  patientId: string;
  className?: string;
}

export const MedicationsSection: React.FC<MedicationsSectionProps> = ({ patientId, className }) => {
  const sectionType = 'treatment';  // Changed from 'medication' to 'treatment' to match valid SectionType values
  const sectionClasses = getSectionClasses(sectionType);

  const [isAdding, setIsAdding] = useState(false);
  const [newMedication, setNewMedication] = useState({ name: '', dosage: '', frequency: '' });

  // This hook would need to be implemented - simplified version for now
  const { 
    medications = [],
    addMedication,
    removeMedication,
    isLoading
  } = useMedications(patientId);

  const handleAddMedication = async () => {
    if (newMedication.name.trim()) {
      await addMedication(newMedication);
      setNewMedication({ name: '', dosage: '', frequency: '' });
      setIsAdding(false);
    }
  };

  const handleRemoveMedication = async (id: string) => {
    await removeMedication(id);
  };

  const renderCollapsedContent = () => (
    <div className={`text-sm ${sectionClasses.text}`}>
      <span className="font-semibold">{medications.length} medications</span>
    </div>
  );

  const renderHeaderContent = () => null;

  return (
    <ThemedSection
      title="Medications"
      sectionType="treatment"
      icon={<Pill className="h-5 w-5" />}
      isEditing={false}
      className={className}
      collapsedContent={renderCollapsedContent()}
      headerContent={renderHeaderContent()}
    >
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">Current Medications</h3>
          <Button 
            onClick={() => setIsAdding(true)} 
            size="small"
            variant="contained"
            startIcon={<Plus className="h-4 w-4" />}
            sx={{
              bgcolor: '#7c3aed',
              '&:hover': {
                bgcolor: '#6d28d9'
              },
              whiteSpace: 'nowrap'
            }}
          >
            Add Medication
          </Button>
        </div>

        {isAdding && (
          <Card 
            variant="outlined"
            sx={{
              border: '1px dashed #d1d5db',
              bgcolor: '#f9fafb80'
            }}
          >
            <CardHeader sx={{ pb: 1 }}>
              <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                Add New Medication
              </Typography>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Medication Name *
                  </label>
                  <TextField
                    value={newMedication.name}
                    onChange={(e) => setNewMedication(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter medication name"
                    fullWidth
                    size="small"
                    variant="outlined"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                  <TextField
                    value={newMedication.dosage}
                    onChange={(e) => setNewMedication(prev => ({ ...prev, dosage: e.target.value }))}
                    placeholder="e.g. 5mg, 1 tablet"
                    fullWidth
                    size="small"
                    variant="outlined"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                  <TextField
                    value={newMedication.frequency}
                    onChange={(e) => setNewMedication(prev => ({ ...prev, frequency: e.target.value }))}
                    placeholder="e.g. Twice daily, Every 8 hours"
                    fullWidth
                    size="small"
                    variant="outlined"
                  />
                </div>
                <div className="pt-2 flex justify-end space-x-2">
                  <Button 
                    variant="outlined" 
                    size="small" 
                    onClick={() => {
                      setIsAdding(false);
                      setNewMedication({ name: '', dosage: '', frequency: '' });
                    }}
                    sx={{
                      borderColor: '#d1d5db',
                      color: 'text.secondary',
                      '&:hover': {
                        borderColor: '#9ca3af',
                        bgcolor: '#f9fafb'
                      }
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleAddMedication} 
                    size="small"
                    variant="contained"
                    disabled={!newMedication.name.trim()}
                    sx={{
                      bgcolor: '#7c3aed',
                      '&:hover': {
                        bgcolor: '#6d28d9'
                      },
                      '&:disabled': {
                        bgcolor: '#d1d5db',
                        color: '#9ca3af'
                      }
                    }}
                  >
                    Save Medication
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {medications.length > 0 ? (
          <div className="grid gap-3">
            {medications.map((medication) => (
              <Card key={medication.id} sx={{ bgcolor: 'white' }}>
                <CardContent sx={{ pt: 2 }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-lg">{medication.name}</h4>
                      {medication.dosage && (
                        <p className="text-sm text-gray-600">Dosage: {medication.dosage}</p>
                      )}
                      {medication.frequency && (
                        <p className="text-sm text-gray-600">Frequency: {medication.frequency}</p>
                      )}
                      {medication.startDate && (
                        <p className="text-sm text-gray-600 mt-1">
                          Started: {new Date(medication.startDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <Button 
                      variant="text" 
                      size="small" 
                      onClick={() => handleRemoveMedication(medication.id)}
                      sx={{
                        color: '#9ca3af',
                        minWidth: 'auto',
                        p: 0.5,
                        '&:hover': {
                          color: '#ef4444',
                          bgcolor: 'transparent'
                        }
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center p-8 border border-dashed border-gray-300 rounded-lg bg-gray-50">
            <Pill className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No medications added yet</p>
            <Button 
              onClick={() => setIsAdding(true)} 
              variant="outlined" 
              size="small"
              sx={{
                mt: 1,
                borderColor: '#d1d5db',
                color: 'text.secondary',
                '&:hover': {
                  borderColor: '#9ca3af',
                  bgcolor: '#f9fafb'
                }
              }}
            >
              Add Medication
            </Button>
          </div>
        )}
      </div>
    </ThemedSection>
  );
};