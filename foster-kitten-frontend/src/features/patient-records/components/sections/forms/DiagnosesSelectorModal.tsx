/**
 * File: DiagnosesSelectorModal.tsx
 * Path: src/features/patient-records/components/sections/forms
 * 
 * A modal-based diagnosis selector with alphabetical ordering
 */

import React, { useState, useEffect } from 'react';
import { 
  Dialog, DialogContent, DialogTitle, DialogActions,
  TextField, Button, Box, Typography, List, ListItem, 
  ListItemButton, ListItemText, Chip, IconButton
} from '@mui/material';
import { 
  Check as CheckIcon, Close as XIcon, Search as SearchIcon, 
  LocalHospital as StethoscopeIcon
} from '@mui/icons-material';
import { DIAGNOSES } from '@/domain/diagnosis';

interface DiagnosesSelectorModalProps {
  selectedDiagnosis: string;
  onDiagnosisChange: (diagnosis: string) => void;
  onCategoryChange?: (category: string, secondaryCategories?: readonly string[]) => void;
  disabled?: boolean;
}

const DiagnosesSelectorModal: React.FC<DiagnosesSelectorModalProps> = ({
  selectedDiagnosis,
  onDiagnosisChange,
  onCategoryChange,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tempSelectedDiagnosis, setTempSelectedDiagnosis] = useState<string>('');

  // Initialize temp state when modal opens
  useEffect(() => {
    if (isOpen) {
      setTempSelectedDiagnosis(selectedDiagnosis);
    } else {
      setSearchQuery('');
    }
  }, [isOpen, selectedDiagnosis]);

  // Get sorted diagnoses alphabetically
  const getSortedDiagnoses = () => {
    return Object.values(DIAGNOSES).sort((a, b) => 
      a.name.localeCompare(b.name)
    );
  };

  // Filter diagnoses based on search query
  const getFilteredDiagnoses = () => {
    const sortedDiagnoses = getSortedDiagnoses();
    
    if (!searchQuery.trim()) return sortedDiagnoses;
    
    const query = searchQuery.toLowerCase();
    return sortedDiagnoses.filter(diagnosis =>
      diagnosis.name.toLowerCase().includes(query) ||
      diagnosis.description.toLowerCase().includes(query) ||
      diagnosis.category.toLowerCase().includes(query)
    );
  };

  // Select diagnosis
  const selectDiagnosis = (diagnosisName: string) => {
    setTempSelectedDiagnosis(diagnosisName);
  };

  // Handle save action
  const handleSave = () => {
    onDiagnosisChange(tempSelectedDiagnosis);
    
    // If we have a category change handler, update the category too
    if (onCategoryChange && tempSelectedDiagnosis) {
      const selectedDiagnosisObj = Object.values(DIAGNOSES).find(d => d.name === tempSelectedDiagnosis);
      if (selectedDiagnosisObj) {
        onCategoryChange(
          selectedDiagnosisObj.category, 
          'secondaryCategories' in selectedDiagnosisObj ? selectedDiagnosisObj.secondaryCategories : undefined
        );
      }
    }
    
    setIsOpen(false);
  };

  // Handle cancel action
  const handleCancel = () => {
    setTempSelectedDiagnosis(selectedDiagnosis);
    setIsOpen(false);
  };

  // Get the currently selected diagnosis object
  const getSelectedDiagnosisObj = () => {
    return Object.values(DIAGNOSES).find(d => d.name === tempSelectedDiagnosis);
  };

  const selectedDiagnosisObj = getSelectedDiagnosisObj();

  return (
    <>
      <Button
        variant="contained"
        startIcon={<StethoscopeIcon />}
        onClick={() => setIsOpen(true)}
        disabled={disabled}
        sx={{
          bgcolor: '#7c3aed',
          borderRadius: 3,
          px: 3,
          py: 1,
          '&:hover': {
            bgcolor: '#6d28d9'
          }
        }}
      >
        Select Diagnosis
      </Button>
      
      <Dialog 
        open={isOpen} 
        onClose={handleCancel}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'white',
            borderRadius: 2,
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ fontWeight: 500, mb: 0.5, fontSize: '1.25rem' }}>
            Select Diagnosis
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Choose the diagnosis for this patient. Diagnoses are listed alphabetically.
          </Typography>
        </DialogTitle>
        
        <DialogContent sx={{ px: 3, py: 2 }}>
          {/* Search input */}
          <Box sx={{ position: 'relative', mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Search diagnoses by name, description, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
                ),
                endAdornment: searchQuery && (
                  <IconButton 
                    size="small"
                    onClick={() => setSearchQuery('')}
                  >
                    <XIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                ),
                sx: {
                  bgcolor: 'white',
                  '& fieldset': {
                    borderColor: '#7c3aed',
                    borderWidth: 2
                  },
                  '&:hover fieldset': {
                    borderColor: '#6d28d9'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#7c3aed'
                  }
                }
              }}
            />
          </Box>

          {/* Selected diagnosis preview */}
          {selectedDiagnosisObj && (
            <Box sx={{ 
              mb: 2, 
              p: 2, 
              bgcolor: '#f3e8ff', 
              borderRadius: 2, 
              border: 1, 
              borderColor: '#c4b5fd' 
            }}>
              <Typography variant="body2" sx={{ fontWeight: 500, color: '#7c3aed', mb: 0.5 }}>
                Selected: {selectedDiagnosisObj.name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#6d28d9' }}>
                Category: {selectedDiagnosisObj.category.charAt(0).toUpperCase() + selectedDiagnosisObj.category.slice(1)}
                {'secondaryCategories' in selectedDiagnosisObj && selectedDiagnosisObj.secondaryCategories && selectedDiagnosisObj.secondaryCategories.length > 0 && (
                  <span> • Secondary: {selectedDiagnosisObj.secondaryCategories.map(c => 
                    c.charAt(0).toUpperCase() + c.slice(1)
                  ).join(', ')}</span>
                )}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                {selectedDiagnosisObj.description}
              </Typography>
            </Box>
          )}
        
          {/* Diagnoses list */}
          <Box sx={{ 
            border: 1, 
            borderColor: 'grey.200', 
            borderRadius: 2, 
            bgcolor: 'white', 
            overflow: 'hidden',
            maxHeight: 400,
            overflowY: 'auto'
          }}>
            {(() => {
              const filteredDiagnoses = getFilteredDiagnoses();
              
              if (filteredDiagnoses.length === 0) {
                return (
                  <Box sx={{ textAlign: 'center', color: 'text.secondary', py: 4 }}>
                    <Typography>
                      {searchQuery 
                        ? `No diagnoses match "${searchQuery}"` 
                        : 'No diagnoses available'}
                    </Typography>
                  </Box>
                );
              }
              
              return (
                <List sx={{ p: 0 }}>
                  {filteredDiagnoses.map((diagnosis) => {
                    const isSelected = tempSelectedDiagnosis === diagnosis.name;
                    return (
                      <ListItem 
                        key={diagnosis.id} 
                        disablePadding
                        sx={{
                          borderBottom: 1,
                          borderColor: 'grey.100',
                          '&:last-child': {
                            borderBottom: 0
                          }
                        }}
                      >
                        <ListItemButton
                          onClick={() => selectDiagnosis(diagnosis.name)}
                          sx={{
                            p: 2,
                            bgcolor: isSelected ? '#f3e8ff' : 'transparent',
                            borderLeft: isSelected ? 4 : 0,
                            borderColor: isSelected ? '#7c3aed' : 'transparent',
                            '&:hover': {
                              bgcolor: isSelected ? '#f3e8ff' : 'grey.50'
                            }
                          }}
                        >
                          <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                                  {diagnosis.name}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                  {diagnosis.category.charAt(0).toUpperCase() + diagnosis.category.slice(1)}
                                  {'secondaryCategories' in diagnosis && diagnosis.secondaryCategories && diagnosis.secondaryCategories.length > 0 && (
                                    <span> • {diagnosis.secondaryCategories.map(c => 
                                      c.charAt(0).toUpperCase() + c.slice(1)
                                    ).join(', ')}</span>
                                  )}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                                  {diagnosis.description}
                                </Typography>
                                {diagnosis.requiresVetApproval && (
                                  <Chip 
                                    label="Requires Vet Approval"
                                    size="small"
                                    sx={{ 
                                      mt: 1, 
                                      bgcolor: '#fef3c7', 
                                      color: '#92400e',
                                      fontSize: 10
                                    }}
                                  />
                                )}
                              </Box>
                              {isSelected && (
                                <CheckIcon sx={{ fontSize: 20, color: '#7c3aed', ml: 1 }} />
                              )}
                            </Box>
                          </Box>
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </List>
              );
            })()}
          </Box>
        </DialogContent>

        {/* Footer with action buttons */}
        <DialogActions 
          sx={{ 
            px: 3, 
            py: 2, 
            borderTop: 1, 
            borderColor: 'grey.200',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            alignItems: 'stretch'
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
            {tempSelectedDiagnosis ? '1 diagnosis selected' : 'No diagnosis selected'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              onClick={() => setTempSelectedDiagnosis('')}
              disabled={!tempSelectedDiagnosis}
              sx={{
                borderColor: 'grey.300',
                color: 'text.secondary',
                minWidth: 80,
                py: 1.5
              }}
            >
              Clear
            </Button>
            <Button
              variant="outlined"
              onClick={handleCancel}
              sx={{
                borderColor: 'grey.300',
                color: 'text.secondary',
                minWidth: 80,
                py: 1.5
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={!tempSelectedDiagnosis}
              sx={{
                bgcolor: '#7c3aed',
                borderRadius: 1,
                minWidth: 80,
                py: 1.5,
                '&:hover': {
                  bgcolor: '#6d28d9'
                }
              }}
            >
              Select
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DiagnosesSelectorModal;