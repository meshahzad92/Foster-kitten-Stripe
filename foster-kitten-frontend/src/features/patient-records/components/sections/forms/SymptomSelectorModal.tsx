/**
 * File: SymptomSelectorModal.tsx
 * Path: src/features/patient-records/components/sections/forms/symptom-selector
 * 
 * A modal-based symptom selector with tabbed categories
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  Tabs,
  Tab,
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Typography,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Check,
  Close,
  Search,
  MedicalServices,
  Clear
} from '@mui/icons-material';
import {
  SymptomCategory,
  SYMPTOMS_BY_CATEGORY,
  SYMPTOM_CATEGORY_LABELS,
  getSymptomLabel,
  type StandardSymptom
} from '@/domain/diagnosis/constants/symptomConstants';


interface SymptomSelectorModalProps {
  selectedSymptoms: string[];
  onSymptomsChange: (symptoms: string[]) => void;
  disabled?: boolean;
}

const SymptomSelectorModal: React.FC<SymptomSelectorModalProps> = ({
  selectedSymptoms,
  onSymptomsChange,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SymptomCategory>(SymptomCategory.RESPIRATORY);
  // Local state for temporary changes
  const [tempSelectedSymptoms, setTempSelectedSymptoms] = useState<string[]>([]);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Initialize temp state when modal opens
  useEffect(() => {
    if (isOpen) {
      setTempSelectedSymptoms([...selectedSymptoms]);
    } else {
      setSearchQuery('');
    }
  }, [isOpen, selectedSymptoms]);

  // Filter symptoms based on search query across all categories
  const getFilteredSymptoms = (categorySymptoms: readonly string[]) => {
    if (!searchQuery.trim()) return categorySymptoms;
    
    return categorySymptoms.filter(symptom =>
      getSymptomLabel(symptom).toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  // Toggle symptom selection (now updates temporary state)
  const toggleSymptom = (symptom: string) => {
    const isSelected = tempSelectedSymptoms.includes(symptom);
    if (isSelected) {
      setTempSelectedSymptoms(tempSelectedSymptoms.filter(s => s !== symptom));
    } else {
      setTempSelectedSymptoms([...tempSelectedSymptoms, symptom]);
    }
  };

  // Handle save action
  const handleSave = () => {
    onSymptomsChange(tempSelectedSymptoms);
    setIsOpen(false);
  };

  // Handle cancel action
  const handleCancel = () => {
    setTempSelectedSymptoms([...selectedSymptoms]);
    setIsOpen(false);
  };

  // Get count of selected symptoms for display
  const selectedCount = tempSelectedSymptoms.length;

  return (
    <>
      <Button
        variant="contained"
        startIcon={<MedicalServices />}
        onClick={() => setIsOpen(true)}
        disabled={disabled}
        sx={{
          backgroundColor: '#7c3aed', // purple-600
          color: 'white',
          borderRadius: 3,
          px: 3,
          py: 1.5,
          '&:hover': {
            backgroundColor: '#6d28d9' // purple-700
          },
          '&:disabled': {
            backgroundColor: '#9ca3af'
          }
        }}
      >
        Select Presenting Symptoms
        {selectedSymptoms.length > 0 && (
          <Chip
            label={selectedSymptoms.length}
            size="small"
            sx={{
              ml: 1,
              backgroundColor: '#e0e7ff', // indigo-100
              color: '#3730a3', // indigo-800
              border: '1px solid #c7d2fe' // indigo-200
            }}
          />
        )}
      </Button>

      <Dialog 
        open={isOpen} 
        onClose={() => setIsOpen(false)}
        fullScreen={fullScreen}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            height: fullScreen 
              ? 'calc(100vh - env(safe-area-inset-top) - env(safe-area-inset-bottom))'
              : '90vh',
            borderRadius: fullScreen ? 0 : 2,
            ...(fullScreen && {
              marginTop: 'env(safe-area-inset-top)',
              marginBottom: 'env(safe-area-inset-bottom)',
              maxHeight: 'calc(100vh - env(safe-area-inset-top) - env(safe-area-inset-bottom))'
            })
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            pb: 1,
            pt: fullScreen ? 'calc(16px + env(safe-area-inset-top))' : 2
          }}
        >
          <Typography variant="h5" component="div" sx={{ fontWeight: 500 }}>
            Select Presenting Symptoms at Diagnosis
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Choose the symptoms observed at the time of diagnosis. Use the tabs to browse by category or search across all symptoms.
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Search input */}
          <Box sx={{ p: 3, pb: 2 }}>
            <TextField
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symptoms across all categories..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setSearchQuery('')}
                      size="small"
                      edge="end"
                    >
                      <Clear sx={{ color: 'text.disabled' }} />
                    </IconButton>
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#7c3aed'
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#7c3aed'
                  }
                }
              }}
            />
          </Box>

          {/* Selected symptoms summary - fixed height */}
          {selectedCount > 0 && (
            <Paper 
              sx={{ 
                mx: 3, 
                mb: 2, 
                p: 2, 
                backgroundColor: '#eff6ff', // indigo-50
                border: '1px solid #c7d2fe', // indigo-200
                minHeight: 80,
                maxHeight: 80,
                overflow: 'hidden'
              }}
            >
              <Typography variant="subtitle2" sx={{ color: '#3730a3', mb: 1, fontWeight: 500 }}>
                Selected Symptoms ({selectedCount}):
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {tempSelectedSymptoms.slice(0, 4).map((symptom) => (
                  <Chip
                    key={symptom}
                    label={getSymptomLabel(symptom)}
                    onDelete={() => toggleSymptom(symptom)}
                    deleteIcon={<Close sx={{ fontSize: 16 }} />}
                    size="small"
                    sx={{
                      backgroundColor: '#f3e8ff', // purple-100
                      color: '#6b21a8', // purple-800
                      border: '1px solid #e9d5ff', // purple-200
                      fontSize: '0.75rem',
                      height: 24,
                      '& .MuiChip-deleteIcon': {
                        color: '#7c3aed', // purple-600
                        '&:hover': {
                          color: '#581c87' // purple-900
                        }
                      }
                    }}
                  />
                ))}
                {tempSelectedSymptoms.length > 4 && (
                  <Chip
                    label={`+${tempSelectedSymptoms.length - 4} more`}
                    size="small"
                    sx={{
                      backgroundColor: '#f3f4f6', // gray-100
                      color: '#4b5563', // gray-600
                      border: '1px solid #d1d5db', // gray-200
                      fontSize: '0.75rem',
                      height: 24
                    }}
                  />
                )}
              </Box>
            </Paper>
          )}

          {/* Tabbed symptom categories */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Box sx={{ 
              borderBottom: 1, 
              borderColor: 'divider', 
              px: 3,
              position: 'sticky',
              top: 0,
              backgroundColor: 'white',
              zIndex: 1
            }}>
              <Tabs
                value={Object.keys(SYMPTOM_CATEGORY_LABELS).indexOf(activeTab)}
                onChange={(event, newValue) => {
                  const categories = Object.keys(SYMPTOM_CATEGORY_LABELS);
                  setActiveTab(categories[newValue] as SymptomCategory);
                }}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{
                  minHeight: 40,
                  '& .MuiTabs-indicator': {
                    backgroundColor: '#7c3aed', // purple-600
                    height: 3,
                    borderRadius: '3px 3px 0 0'
                  },
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 500,
                    fontSize: '0.75rem',
                    minHeight: 40,
                    color: '#6b7280', // gray-500
                    '&.Mui-selected': {
                      color: '#7c3aed', // purple-600
                      fontWeight: 600
                    },
                    '&:hover': {
                      color: '#6d28d9', // purple-700
                      backgroundColor: 'rgba(124, 58, 237, 0.08)' // purple with 8% opacity
                    }
                  }
                }}
              >
                {Object.entries(SYMPTOM_CATEGORY_LABELS).map(([category, label]) => (
                  <Tab
                    key={category}
                    label={label}
                    id={`symptom-tab-${category}`}
                  />
                ))}
              </Tabs>
            </Box>

            {/* Tab Content - Show current category */}
            <Box 
              sx={{ 
                flex: 1, 
                mx: 3, 
                mt: 1, 
                mb: 2,
                border: '1px solid #e5e7eb', 
                borderRadius: 1, 
                overflow: 'auto',
                backgroundColor: 'white'
              }}
            >
              <Box sx={{ p: 2 }}>
                  {(() => {
                    const symptoms = SYMPTOMS_BY_CATEGORY[activeTab];
                    const filteredSymptoms = getFilteredSymptoms(symptoms);
                    
                    if (filteredSymptoms.length === 0) {
                      return (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {searchQuery 
                              ? `No symptoms in ${SYMPTOM_CATEGORY_LABELS[activeTab]} match "${searchQuery}"` 
                              : `No symptoms in ${SYMPTOM_CATEGORY_LABELS[activeTab]}`}
                          </Typography>
                        </Box>
                      );
                    }
                    
                    return (
                      <List sx={{ p: 0 }}>
                        {filteredSymptoms.map((symptom) => {
                          const isSelected = tempSelectedSymptoms.includes(symptom);
                          return (
                            <ListItemButton
                              key={symptom}
                              onClick={() => toggleSymptom(symptom)}
                              sx={{
                                mb: 1,
                                borderRadius: 1,
                                border: '1px solid',
                                borderColor: isSelected ? '#e9d5ff' : '#e5e7eb', // purple-200 : gray-200
                                backgroundColor: isSelected ? '#f3e8ff' : 'white', // purple-50 : white
                                color: isSelected ? '#6b21a8' : 'text.primary', // purple-800 : default
                                '&:hover': {
                                  backgroundColor: isSelected ? '#f3e8ff' : '#f9fafb', // purple-50 : gray-50
                                  borderColor: isSelected ? '#e9d5ff' : '#d1d5db' // purple-200 : gray-300
                                }
                              }}
                            >
                              <ListItemText 
                                primary={getSymptomLabel(symptom)}
                                primaryTypographyProps={{ 
                                  fontWeight: 500,
                                  fontSize: '0.875rem'
                                }}
                              />
                              {isSelected && (
                                <Check sx={{ color: '#7c3aed', ml: 1 }} /> // purple-600
                              )}
                            </ListItemButton>
                          );
                        })}
                      </List>
                    );
                  })()}
                </Box>
            </Box>
          </Box>
        </DialogContent>

        {/* Footer with action buttons */}
        <DialogActions 
          sx={{ 
            px: 3, 
            py: 2, 
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            alignItems: 'stretch'
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
            {selectedCount} symptom{selectedCount !== 1 ? 's' : ''} selected
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              onClick={() => setTempSelectedSymptoms([])}
              disabled={selectedCount === 0}
              sx={{
                borderRadius: 2,
                borderColor: '#d1d5db',
                color: 'text.secondary',
                minWidth: 100,
                py: 1.5,
                '&:hover': {
                  borderColor: '#9ca3af',
                  backgroundColor: '#f9fafb'
                }
              }}
            >
              Clear All
            </Button>
            <Button
              variant="outlined"
              onClick={handleCancel}
              sx={{
                borderRadius: 2,
                borderColor: '#d1d5db',
                color: 'text.secondary',
                minWidth: 100,
                py: 1.5,
                '&:hover': {
                  borderColor: '#9ca3af',
                  backgroundColor: '#f9fafb'
                }
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              sx={{
                backgroundColor: '#7c3aed', // purple-600
                borderRadius: 2,
                minWidth: 100,
                py: 1.5,
                '&:hover': {
                  backgroundColor: '#6d28d9' // purple-700
                }
              }}
            >
              Save
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SymptomSelectorModal;