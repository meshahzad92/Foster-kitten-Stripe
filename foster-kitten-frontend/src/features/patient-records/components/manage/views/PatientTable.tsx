/**
 * File: PatientTable.tsx
 * Path: src/features/patient-records/components/manage/views
 */

// src/features/patient-records/components/manage/views/PatientTable.tsx

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Paper,
  Checkbox,
  Box
} from '@mui/material';
import { ArrowUpward, ArrowDownward } from '@mui/icons-material';
import PatientRow from '@/features/patient-records/components/manage/views/PatientRow';
import PatientStatusBadge from '@/features/patient-records/components/common/PatientStatusBadge';
import { formatAge } from '@/features/analytics/types/growth';
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { SortConfig } from '@/features/patient-records/types/filters';

// Define a local interface that extends PatientProfile with analytics data
interface PatientWithAnalytics extends PatientProfile {
  analyticsData?: {
    ageInDays?: number;
    weight?: number;
  };
}

interface PatientTableProps {
  patients: PatientWithAnalytics[];
  onViewPatient: (patientId: PatientId) => void;
  onSelectPatient: (patientId: PatientId) => void;
  selectedPatients: Set<string>;
  sortConfig: SortConfig;
  onSortChange: (config: SortConfig) => void;
}

const PatientTable: React.FC<PatientTableProps> = ({
  patients,
  onViewPatient,
  onSelectPatient,
  selectedPatients,
  sortConfig,
  onSortChange
}) => {
  const handleSort = (field: string) => {
    if (sortConfig.field === field) {
      // Toggle direction if same field
      onSortChange({
        field,
        direction: sortConfig.direction === 'asc' ? 'desc' : 'asc'
      });
    } else {
      // New field, default to ascending
      onSortChange({
        field,
        direction: 'asc'
      });
    }
  };

  // Helper to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Calculate age in days for each patient
  const calculateAgeInDays = (dateOfBirth: string): number => {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <TableContainer 
      component={Paper} 
      sx={{ 
        bgcolor: 'white',
        borderRadius: 2,
        border: 2,
        borderColor: '#e9d5ff',
        boxShadow: 1,
        overflowX: 'auto',
        overflowY: 'hidden'
      }}
    >
      <Table sx={{ minWidth: 750 }}>
        <TableHead>
          <TableRow sx={{ bgcolor: '#faf5ff' }}>
            <TableCell padding="checkbox" sx={{ borderBottom: '2px solid #e9d5ff' }}>
              <Checkbox
                color="primary"
                checked={patients.length > 0 && patients.every(p => selectedPatients.has(p.id.valueOf()))}
                onChange={(e) => {
                  if (e.target.checked) {
                    // Select all patients
                    patients.forEach(p => onSelectPatient(p.id));
                  } else {
                    // Clear all selections
                    patients.forEach(p => {
                      if (selectedPatients.has(p.id.valueOf())) {
                        onSelectPatient(p.id);
                      }
                    });
                  }
                }}
                sx={{
                  color: '#7c3aed',
                  '&.Mui-checked': {
                    color: '#7c3aed'
                  }
                }}
              />
            </TableCell>
            
            <TableCell sx={{ borderBottom: '2px solid #e9d5ff' }}>
              <TableSortLabel
                active={sortConfig.field === 'name'}
                direction={sortConfig.field === 'name' ? sortConfig.direction : 'asc'}
                onClick={() => handleSort('name')}
                sx={{
                  color: '#7c3aed',
                  '&.Mui-active': {
                    color: '#7c3aed'
                  },
                  '& .MuiTableSortLabel-icon': {
                    color: '#7c3aed !important'
                  }
                }}
              >
                Name
              </TableSortLabel>
            </TableCell>
            
            <TableCell sx={{ borderBottom: '2px solid #e9d5ff' }}>
              <TableSortLabel
                active={sortConfig.field === 'dateOfBirth'}
                direction={sortConfig.field === 'dateOfBirth' ? sortConfig.direction : 'asc'}
                onClick={() => handleSort('dateOfBirth')}
                sx={{
                  color: '#7c3aed',
                  '&.Mui-active': {
                    color: '#7c3aed'
                  },
                  '& .MuiTableSortLabel-icon': {
                    color: '#7c3aed !important'
                  }
                }}
              >
                Age
              </TableSortLabel>
            </TableCell>
            
            <TableCell sx={{ borderBottom: '2px solid #e9d5ff' }}>
              <TableSortLabel
                active={sortConfig.field === 'intake.date'}
                direction={sortConfig.field === 'intake.date' ? sortConfig.direction : 'asc'}
                onClick={() => handleSort('intake.date')}
                sx={{
                  color: '#7c3aed',
                  '&.Mui-active': {
                    color: '#7c3aed'
                  },
                  '& .MuiTableSortLabel-icon': {
                    color: '#7c3aed !important'
                  }
                }}
              >
                Intake Date
              </TableSortLabel>
            </TableCell>
            
            <TableCell sx={{ borderBottom: '2px solid #e9d5ff' }}>
              <TableSortLabel
                active={sortConfig.field === 'status'}
                direction={sortConfig.field === 'status' ? sortConfig.direction : 'asc'}
                onClick={() => handleSort('status')}
                sx={{
                  color: '#7c3aed',
                  '&.Mui-active': {
                    color: '#7c3aed'
                  },
                  '& .MuiTableSortLabel-icon': {
                    color: '#7c3aed !important'
                  }
                }}
              >
                Status
              </TableSortLabel>
            </TableCell>
            
            <TableCell sx={{ borderBottom: '2px solid #e9d5ff' }}>
              <TableSortLabel
                active={sortConfig.field === 'weight'}
                direction={sortConfig.field === 'weight' ? sortConfig.direction : 'asc'}
                onClick={() => handleSort('weight')}
                sx={{
                  color: '#7c3aed',
                  '&.Mui-active': {
                    color: '#7c3aed'
                  },
                  '& .MuiTableSortLabel-icon': {
                    color: '#7c3aed !important'
                  }
                }}
              >
                Weight
              </TableSortLabel>
            </TableCell>
            
            <TableCell align="right" sx={{ borderBottom: '2px solid #e9d5ff' }}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        
        <TableBody>
          {patients.map((patient) => {
            const ageInDays = patient.analyticsData?.ageInDays || calculateAgeInDays(patient.dateOfBirth);
            const weight = patient.analyticsData?.weight;
            const isSelected = selectedPatients.has(patient.id.valueOf());
            
            return (
              <PatientRow
                key={patient.id.valueOf()}
                patient={patient}
                ageDisplay={formatAge(ageInDays)}
                weightDisplay={weight ? `${weight} oz` : 'Not recorded'}
                intakeDateDisplay={formatDate(patient.intake.date)}
                isSelected={isSelected}
                onSelect={() => onSelectPatient(patient.id)}
                onView={() => onViewPatient(patient.id)}
              />
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default PatientTable;