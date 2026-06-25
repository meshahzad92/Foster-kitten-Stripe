/**
 * File: PatientRow.tsx
 * Path: src/features/patient-records/components/manage/views
 */

// src/features/patient-records/components/manage/views/PatientRow.tsx

import React, { useState } from 'react';
import {
  TableRow,
  TableCell,
  Checkbox,
  Avatar,
  Box,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Divider
} from '@mui/material';
import { 
  Edit, 
  Delete as Trash2, 
  Visibility as Eye, 
  MoreHoriz as MoreHorizontal, 
  Archive
} from '@mui/icons-material';
import PatientStatusBadge from '@/features/patient-records/components/common/PatientStatusBadge';
import type { PatientProfile } from '@/domain/patient';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';

interface PatientRowProps {
  patient: PatientProfile;
  ageDisplay: string;
  weightDisplay: string;
  intakeDateDisplay: string;
  isSelected: boolean;
  onSelect: () => void;
  onView: () => void;
}

const PatientRow: React.FC<PatientRowProps> = ({
  patient,
  ageDisplay,
  weightDisplay,
  intakeDateDisplay,
  isSelected,
  onSelect,
  onView
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <TableRow 
      hover
      sx={{
        '&:hover': {
          bgcolor: '#faf5ff'
        }
      }}
    >
      <TableCell padding="checkbox">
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
      </TableCell>
      
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              bgcolor: '#f3e8ff',
              color: '#7c3aed',
              fontSize: '0.875rem',
              fontWeight: 500
            }}
          >
            {patient.name.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ ml: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                {patient.name}
              </Typography>
              {isExamplePatient(patient.id) && (
                <Box
                  sx={{
                    backgroundColor: '#fbbf24',
                    color: '#78350f',
                    px: 0.75,
                    py: 0.125,
                    borderRadius: '10px',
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
      </TableCell>
      
      <TableCell>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {ageDisplay}
        </Typography>
      </TableCell>
      
      <TableCell>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {intakeDateDisplay}
        </Typography>
      </TableCell>
      
      <TableCell>
        <PatientStatusBadge status={patient.status} />
      </TableCell>
      
      <TableCell>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {weightDisplay}
        </Typography>
      </TableCell>
      
      <TableCell align="right">
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button
            onClick={onView}
            variant="contained"
            size="small"
            sx={{
              bgcolor: '#7c3aed',
              fontSize: '0.75rem',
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
            <MoreHorizontal />
          </IconButton>
        </Stack>
        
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
      </TableCell>
    </TableRow>
  );
};

export default PatientRow;