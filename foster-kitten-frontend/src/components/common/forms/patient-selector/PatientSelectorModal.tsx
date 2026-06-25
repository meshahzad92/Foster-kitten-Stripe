/**
 * File: PatientSelectorModal.tsx
 * Path: src/components/common/forms/patient-selector
 * 
 * A modal-based patient selector with search functionality
 * Updated for better mobile experience
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  IconButton,
  TextField,
  Box,
  Typography,
  CircularProgress
} from '@mui/material';
import { Pets, Check, Close, Search } from '@mui/icons-material';
import type { PatientProfile, PatientId } from '@/domain/patient';
import { abbreviateName } from '@/utils/formatting/nameAbbreviation';
import { getHeaderClasses } from '@/lib/theme';
import ToggleSwitch from './ToggleSwitch';

interface PatientSelectorModalProps {
  selectedPatient?: PatientProfile;
  patients: PatientProfile[];
  onPatientChange: (patientId: PatientId) => void;
  onAddNewClick: () => void;
  isLoading?: boolean;
  showCurrentPatients: boolean;
  toggleCurrentPatients: () => void;
  disabled?: boolean;
}

const PatientSelectorModal: React.FC<PatientSelectorModalProps> = ({
  selectedPatient,
  patients,
  onPatientChange,
  onAddNewClick,
  isLoading = false,
  showCurrentPatients,
  toggleCurrentPatients,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter patients based on search query
  const filteredPatients = patients?.filter(patient => 
    patient?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  // Focus search input when search becomes active
  useEffect(() => {
    if (isSearchActive && searchInputRef.current) {
      // Short delay to ensure the search field is fully rendered
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isSearchActive]);

  // Reset search when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setIsSearchActive(false);
    }
  }, [isOpen]);

  // Get abbreviated display name for the selected patient
  const displayName = selectedPatient 
    ? abbreviateName(selectedPatient.name)
    : "Select Kitten";

  // Check if name is abbreviated (for tooltip)
  const isNameAbbreviated = selectedPatient && displayName !== selectedPatient.name;

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        data-testid="patient-selector"
        startIcon={
          <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24 }}>
            <Pets sx={{ fontSize: 20, color: 'white', zIndex: 10 }} />
            {isLoading && (
              <CircularProgress 
                size={24} 
                sx={{ 
                  position: 'absolute',
                  color: 'white',
                  '& .MuiCircularProgress-circle': {
                    strokeLinecap: 'round'
                  }
                }}
              />
            )}
          </Box>
        }
        sx={{
          backgroundColor: '#7c3aed',
          color: 'white',
          borderRadius: '9999px',
          px: 2,
          py: 1,
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '1rem',
          maxWidth: '250px',
          '&:hover': {
            backgroundColor: '#6d28d9'
          }
        }}
        title={isNameAbbreviated && selectedPatient ? selectedPatient.name : undefined}
        disabled={disabled}
      >
        <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
          {displayName}
        </Box>
      </Button>
      
      <Dialog open={isOpen} onClose={() => setIsOpen(false)} maxWidth="md" fullWidth>
        <DialogContent sx={{ p: 3, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <IconButton
              onClick={() => setIsSearchActive(!isSearchActive)}
              sx={{ 
                mr: 1, 
                color: isSearchActive ? '#3b82f6' : '#6b7280',
                '&:hover': { backgroundColor: '#f3f4f6' }
              }}
              aria-label={isSearchActive ? "Close search" : "Open search"}
            >
              <Search />
            </IconButton>
            <Box sx={{ flex: 1 }}>
              <DialogTitle sx={{ p: 0, fontSize: '1.125rem', fontWeight: 500 }}>Select a Kitten</DialogTitle>
              <Typography variant="body2" sx={{ color: '#6b7280', mt: 0.5 }}>
                Choose a kitten to view or edit their profile
              </Typography>
            </Box>
          </Box>
          
          {/* Collapsible search input */}
          {isSearchActive && (
            <Box sx={{ mb: 2 }}>
              <TextField
                inputRef={searchInputRef}
                fullWidth
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kittens..."
                InputProps={{
                  startAdornment: <Search sx={{ color: '#9ca3af', mr: 1 }} />,
                  endAdornment: searchQuery && (
                    <IconButton
                      onClick={() => setSearchQuery('')}
                      size="small"
                      sx={{ p: 0.5 }}
                    >
                      <Close sx={{ fontSize: 16, color: '#9ca3af' }} />
                    </IconButton>
                  )
                }}
                variant="outlined"
                size="small"
              />
            </Box>
          )}

          {/* Toggle switch for Current/Past */}
          <ToggleSwitch
            showCurrentPatients={showCurrentPatients}
            onToggle={toggleCurrentPatients}
            onAddNewClick={() => {
              setIsOpen(false);
              onAddNewClick();
            }}
            disabled={isLoading}
          />
          
          {/* Patient list section - taking remaining space with proper scroll */}
          <Box sx={{ mt: 2, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flex: 1, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'white', overflow: 'hidden' }}>
              {filteredPatients.length === 0 ? (
                <Box sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                  {searchQuery 
                    ? 'No kittens match your search' 
                    : (showCurrentPatients ? 'No active kittens' : 'No past kittens')}
                </Box>
              ) : (
                <List sx={{ maxHeight: 240, overflow: 'auto', p: 0 }}>
                  {filteredPatients.map((patient) => {
                    // Apply abbreviation to each patient in the modal
                    const patientDisplayName = abbreviateName(patient.name);
                    const isPatientNameAbbreviated = patientDisplayName !== patient.name;
                    const isSelected = selectedPatient?.id.valueOf() === patient.id.valueOf();
                    
                    return (
                      <ListItem key={patient.id.valueOf()} disablePadding>
                        <ListItemButton
                          onClick={() => {
                            onPatientChange(patient.id);
                            setIsOpen(false);
                          }}
                          selected={isSelected}
                          sx={{
                            px: 2,
                            py: 1.5,
                            '&.Mui-selected': {
                              backgroundColor: '#f0f9ff',
                              color: '#0f766e',
                              '&:hover': {
                                backgroundColor: '#e0f2fe'
                              }
                            },
                            '&:hover': {
                              backgroundColor: '#f0f9ff',
                              color: '#0f766e'
                            }
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            {isSelected && <Check sx={{ fontSize: 20 }} />}
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography 
                                variant="body1" 
                                sx={{ 
                                  fontWeight: 500, 
                                  overflow: 'hidden', 
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }}
                                title={isPatientNameAbbreviated ? patient.name : undefined}
                              >
                                {patientDisplayName}
                              </Typography>
                            }
                            secondary={isPatientNameAbbreviated && (
                              <Typography 
                                variant="caption" 
                                sx={{ 
                                  overflow: 'hidden', 
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  color: 'text.secondary'
                                }}
                              >
                                {patient.name}
                              </Typography>
                            )}
                          />
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </List>
              )}
            </Box>
          </Box>
          
          {/* Alphabetical jump section (optional enhancement) */}
          {filteredPatients.length > 10 && !isSearchActive && (
            <Box sx={{ mt: 1, display: 'flex', justifyContent: 'center', gap: 0.5, flexWrap: 'wrap' }}>
              {Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ').map((letter) => {
                // Check if there are patients with names starting with this letter
                const hasPatients = filteredPatients.some(
                  patient => patient.name.charAt(0).toUpperCase() === letter
                );
                
                return (
                  <Button
                    key={letter}
                    disabled={!hasPatients}
                    size="small"
                    sx={{
                      minWidth: 24,
                      width: 24,
                      height: 24,
                      fontSize: '0.75rem',
                      borderRadius: '50%',
                      p: 0,
                      color: hasPatients ? '#0f766e' : '#d1d5db',
                      bgcolor: hasPatients ? '#f3f4f6' : 'transparent',
                      '&:hover': hasPatients ? {
                        bgcolor: '#f0f9ff',
                        color: '#0f766e'
                      } : {},
                      '&:disabled': {
                        color: '#d1d5db'
                      }
                    }}
                    onClick={() => {
                      if (hasPatients) {
                        // Find the first patient starting with this letter and scroll to it
                        const listElement = document.querySelector('[role="list"]');
                        const letterElement = Array.from(
                          document.querySelectorAll('[role="button"]')
                        ).find(
                          (el) => el.textContent?.trim().charAt(0).toUpperCase() === letter
                        );
                        
                        if (listElement && letterElement) {
                          letterElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }
                      }
                    }}
                  >
                    {letter}
                  </Button>
                );
              })}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PatientSelectorModal;