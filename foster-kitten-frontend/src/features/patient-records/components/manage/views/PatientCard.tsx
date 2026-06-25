/**
 * File: PatientCard.tsx
 * Path: src/features/patient-records/components/manage/views
 */

// src/features/patient-records/components/manage/views/PatientCard.tsx

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Checkbox,
  Avatar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Stack,
  Divider,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Visibility as Eye,
  Edit,
  MoreVert as MoreVertical,
  Archive,
  Delete as Trash2
} from '@mui/icons-material';
import PatientStatusBadge from '@/features/patient-records/components/common/PatientStatusBadge';
import { formatAge } from '@/features/analytics/types/growth';
import type { PatientProfile } from '@/domain/patient';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';

// Define a local interface that extends PatientProfile with analytics data
interface PatientWithAnalytics extends PatientProfile {
  analyticsData?: {
    ageInDays?: number;
    weight?: number;
  };
}

interface PatientCardProps {
  patient: PatientWithAnalytics;
  onView: () => void;
  onSelect: () => void;
  isSelected: boolean;
}

const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onView,
  onSelect,
  isSelected
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  // Calculate age in days
  const calculateAgeInDays = (): number => {
    const birthDate = new Date(patient.dateOfBirth);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get age in days, either from analytics data or calculated
  const ageInDays = patient.analyticsData?.ageInDays || calculateAgeInDays();
  
  // Get weight from analytics data
  const weight = patient.analyticsData?.weight;

  return (
    <Card 
      sx={{ 
        position: 'relative',
        bgcolor: 'white',
        borderRadius: 2,
        border: 2,
        borderColor: isSelected ? '#7c3aed' : '#e9d5ff',
        boxShadow: isSelected ? 3 : 1,
        transition: 'all 0.15s ease',
        '&:hover': {
          borderColor: isSelected ? '#7c3aed' : '#c4b5fd',
          boxShadow: 2
        }
      }}
    >
      {/* Selection checkbox */}
      <Box sx={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}>
        <Checkbox
          checked={isSelected}
          onChange={onSelect}
          sx={{
            color: '#7c3aed',
            '&.Mui-checked': {
              color: '#7c3aed'
            }
          }}
        />
      </Box>
      
      {/* Card header with photo/avatar */}
      <Box sx={{ bgcolor: '#faf5ff', p: 2, borderBottom: '1px solid #e9d5ff' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              src={patient.photo?.url}
              alt={patient.name}
              sx={{
                width: 48,
                height: 48,
                bgcolor: '#f3e8ff',
                color: '#7c3aed',
                fontSize: '1.125rem',
                fontWeight: 500
              }}
            >
              {patient.name.charAt(0).toUpperCase()}
            </Avatar>
            
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {patient.name}
                </Typography>
                {isExamplePatient(patient.id) && (
                  <Box
                    sx={{
                      backgroundColor: '#fbbf24',
                      color: '#78350f',
                      px: 1,
                      py: 0.25,
                      borderRadius: '12px',
                      fontSize: '0.625rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.025em'
                    }}
                  >
                    Example
                  </Box>
                )}
              </Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>
                {patient.intake.initialAssessment.sex}
              </Typography>
            </Box>
          </Box>
          
          {/* Status badge */}
          <PatientStatusBadge status={patient.status} />
        </Box>
      </Box>
      
      {/* Card content */}
      <CardContent sx={{ pt: 6 }}>
        <Stack spacing={1.5}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Age
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                {formatAge(ageInDays)}
              </Typography>
            </Box>
            
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Weight
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                {weight ? `${weight} oz` : 'Not recorded'}
              </Typography>
            </Box>
          </Box>
          
          <Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Intake Date
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
              {formatDate(patient.intake.date)}
            </Typography>
          </Box>
          
          {patient.intake.initialAssessment.breed && (
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Breed
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                {patient.intake.initialAssessment.breed}
              </Typography>
            </Box>
          )}
        </Stack>
      </CardContent>
      
      {/* Card actions */}
      <CardActions sx={{ bgcolor: '#faf5ff', px: 2, py: 1.5, justifyContent: 'space-between' }}>
        <Button
          onClick={onView}
          variant="contained"
          size="small"
          startIcon={<Eye />}
          sx={{
            bgcolor: '#7c3aed',
            '&:hover': {
              bgcolor: '#6d28d9'
            }
          }}
        >
          View
        </Button>
        
        <IconButton
          onClick={handleMenuOpen}
          size="small"
          sx={{
            color: 'text.secondary',
            '&:hover': {
              bgcolor: '#f3e8ff'
            }
          }}
        >
          <MoreVertical />
        </IconButton>
        
        {/* Dropdown menu for more actions */}
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          <MenuItem onClick={() => {
            handleMenuClose();
            onView();
          }}>
            <ListItemIcon>
              <Eye fontSize="small" />
            </ListItemIcon>
            <ListItemText>View details</ListItemText>
          </MenuItem>
          
          <MenuItem onClick={() => {
            handleMenuClose();
            // TODO: Navigate to edit page
          }}>
            <ListItemIcon>
              <Edit fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit patient</ListItemText>
          </MenuItem>
          
          <MenuItem onClick={() => {
            handleMenuClose();
            // TODO: Show archive confirmation
          }}>
            <ListItemIcon>
              <Archive fontSize="small" />
            </ListItemIcon>
            <ListItemText>Archive patient</ListItemText>
          </MenuItem>
          
          <Divider />
          
          <MenuItem onClick={() => {
            handleMenuClose();
            // TODO: Show delete confirmation
          }} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <Trash2 fontSize="small" sx={{ color: 'error.main' }} />
            </ListItemIcon>
            <ListItemText>Delete patient</ListItemText>
          </MenuItem>
        </Menu>
      </CardActions>
    </Card>
  );
};

export default PatientCard;