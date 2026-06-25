/**
 * File: DiagnosisSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState } from 'react';
import { Box, Button, Tabs, Tab, Typography } from '@mui/material';
import { Add as PlusIcon } from '@mui/icons-material';
import { DiagnosisListView } from './views/DiagnosisListView';
import { DiagnosisForm } from './forms/DiagnosisForm';
import { useDiagnoses } from '@/features/patient-records/hooks/useDiagnoses';
import { DiagnosisStatus } from '@/domain/diagnosis';
import { ISO8601Date } from '@/domain';
import { getSectionClasses } from '@/lib/theme';
import DeleteConfirmDialog from '@/components/common/dialogs/DeleteConfirmDialog';

interface DiagnosisSectionProps {
  patientId: string;
  className?: string;
}

export const DiagnosisSection: React.FC<DiagnosisSectionProps> = ({ patientId, className }) => {
  const sectionType = 'diagnosis';
  const sectionClasses = getSectionClasses(sectionType);

  const [viewMode, setViewMode] = useState('list');
  const [selectedTab, setSelectedTab] = useState(0); // 0 for active, 1 for resolved
  const [selectedDiagnosisId, setSelectedDiagnosisId] = useState<string | null>(null);
  
  // Material-UI delete dialog state
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [diagnosisToDelete, setDiagnosisToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { 
    diagnoses, 
    activeDiagnoses, 
    resolvedDiagnoses, 
    createDiagnosis, 
    updateDiagnosis,
    deleteDiagnosis,
    refreshDiagnoses 
  } = useDiagnoses(patientId);

  const selectedDiagnosis = diagnoses.find(diagnosis => diagnosis.id === selectedDiagnosisId);

  const handleUpdateStatus = async (id: string, status: DiagnosisStatus) => {
    const diagnosis = diagnoses.find(d => d.id === id);
    if (diagnosis) {
      const updatedDiagnosis = {
        ...diagnosis,
        status,
        resolutionDate: status === 'resolved' ? (new Date().toISOString().split('T')[0] as ISO8601Date) : undefined
      };
      
      await updateDiagnosis(updatedDiagnosis);
      await refreshDiagnoses();
    }
  };

  
  const showDeleteConfirmDialog = (id: string) => {
    setDiagnosisToDelete(id);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!diagnosisToDelete) return;
    
    setIsDeleting(true);
    try {
      await deleteDiagnosis(diagnosisToDelete);
      setShowDeleteDialog(false);
      setDiagnosisToDelete(null);
      setSelectedDiagnosisId(null);
      setViewMode('list');
      await refreshDiagnoses();
    } catch (error) {
      console.error('Error deleting diagnosis:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setDiagnosisToDelete(null);
  };
  
  return (
    <Box className={className}>
      {viewMode === 'list' && (
        <Box sx={{ bgcolor: 'white', borderRadius: 2, boxShadow: 1, p: 2 }}>
          <Box sx={{ mb: 2 }}>
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' }, 
              gap: 2, 
              alignItems: { xs: 'stretch', sm: 'center' }, 
              justifyContent: 'space-between' 
            }}>
              <Box sx={{ 
                display: 'flex',
                bgcolor: '#e8f5e8',
                borderRadius: 3,
                p: 0.5,
                alignSelf: { xs: 'flex-start', sm: 'auto' }
              }}>
                <Button
                  onClick={() => setSelectedTab(0)}
                  sx={{
                    px: 2,
                    py: 1,
                    fontSize: 12,
                    fontWeight: 500,
                    borderRadius: 3,
                    transition: 'all 0.2s ease',
                    bgcolor: selectedTab === 0 ? '#22c55e' : 'transparent',
                    color: selectedTab === 0 ? 'white' : '#166534',
                    '&:hover': {
                      bgcolor: selectedTab === 0 ? '#16a34a' : 'rgba(34, 197, 94, 0.1)'
                    }
                  }}
                >
                  Active
                  <Box 
                    component="span" 
                    sx={{
                      ml: 1,
                      fontSize: 10,
                      borderRadius: 2,
                      px: 1,
                      py: 0.25,
                      fontWeight: 500,
                      bgcolor: selectedTab === 0 ? 'rgba(255, 255, 255, 0.9)' : 'white',
                      color: selectedTab === 0 ? '#22c55e' : '#166534'
                    }}
                  >
                    {activeDiagnoses.length}
                  </Box>
                </Button>
                <Button
                  onClick={() => setSelectedTab(1)}
                  sx={{
                    px: 2,
                    py: 1,
                    fontSize: 12,
                    fontWeight: 500,
                    borderRadius: 3,
                    transition: 'all 0.2s ease',
                    bgcolor: selectedTab === 1 ? '#22c55e' : 'transparent',
                    color: selectedTab === 1 ? 'white' : '#166534',
                    '&:hover': {
                      bgcolor: selectedTab === 1 ? '#16a34a' : 'rgba(34, 197, 94, 0.1)'
                    }
                  }}
                >
                  Resolved
                  <Box 
                    component="span" 
                    sx={{
                      ml: 1,
                      fontSize: 10,
                      borderRadius: 2,
                      px: 1,
                      py: 0.25,
                      fontWeight: 500,
                      bgcolor: selectedTab === 1 ? 'rgba(255, 255, 255, 0.9)' : 'white',
                      color: selectedTab === 1 ? '#22c55e' : '#166534'
                    }}
                  >
                    {resolvedDiagnoses.length}
                  </Box>
                </Button>
              </Box>
              
              <Button 
                onClick={() => setViewMode('form')} 
                variant="contained"
                startIcon={<PlusIcon />}
                sx={{
                  bgcolor: '#7c3aed',
                  borderRadius: 3,
                  px: 2,
                  py: 1.5,
                  fontSize: 14,
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  height: 42,
                  '&:hover': {
                    bgcolor: '#6d28d9'
                  }
                }}
              >
                New Diagnosis
              </Button>
            </Box>
          </Box>
          
          {selectedTab === 0 && (
            <DiagnosisListView 
              diagnoses={activeDiagnoses}
              onEditDiagnosis={(id) => {
                setSelectedDiagnosisId(id);
                setViewMode('edit');
              }}
              onDeleteDiagnosis={(id) => {
                showDeleteConfirmDialog(id);
              }}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
          
          {selectedTab === 1 && (
            <DiagnosisListView 
              diagnoses={resolvedDiagnoses}
              onEditDiagnosis={(id) => {
                setSelectedDiagnosisId(id);
                setViewMode('edit');
              }}
              onDeleteDiagnosis={(id) => {
                showDeleteConfirmDialog(id);
              }}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
        </Box>
      )}

      {(viewMode === 'form' || viewMode === 'edit') && (
        <DiagnosisForm
          patientId={patientId}
          initialValues={viewMode === 'edit' ? selectedDiagnosis : undefined}
          onSubmit={async (data) => {
            if (viewMode === 'edit' && selectedDiagnosis) {
              await updateDiagnosis({
                ...selectedDiagnosis,
                ...data
              });
            } else {
              await createDiagnosis(data);
            }
            setViewMode('list');
            await refreshDiagnoses();
          }}
          onCancel={() => setViewMode('list')}
        />
      )}
      
      {/* Material-UI Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        title="Delete Diagnosis"
        message="Are you sure you want to delete this diagnosis? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />
    </Box>
  );
};