/**
 * File: DiagnosisListView.tsx
 * Path: src/features/patient-records/components/sections/views
 */

import React from 'react';
import { 
  Box, GridLegacy as Grid, Card, CardContent, Typography, Chip, Button, 
  IconButton, Menu, MenuItem, Divider
} from '@mui/material';
import { 
  MoreVert as MoreVerticalIcon, Edit as EditIcon, Delete as DeleteIcon, 
  Description as FileTextIcon, CheckBox as CheckSquareIcon
} from '@mui/icons-material';
import { formatDiagnosisDate } from "@/features/patient-records/utils/diagnosisUtils";
import { getDiagnosisSeverityLabel } from "@/features/patient-records/utils/diagnosisUtils";
import { DiagnosisStatus } from "@/domain/diagnosis";
import SnomedBadge from '@/features/patient-records/snomed/SnomedBadge';
import CareGuideBadge from '@/features/patient-records/components/care-guide/CareGuideBadge';

// Helper function to get severity chip colors based on severity level
const getSeverityChipSx = (severity: string) => {
  switch (severity) {
    case 'mild':
      return { bgcolor: '#dcfce7', color: '#166534' };
    case 'moderate':
      return { bgcolor: '#fef3c7', color: '#92400e' };
    case 'severe':
      return { bgcolor: '#fed7d7', color: '#991b1b' };
    case 'emergency':
      return { bgcolor: '#fecaca', color: '#7f1d1d' };
    default:
      return { bgcolor: 'grey.100', color: 'text.primary' };
  }
};

interface DiagnosisListViewProps {
  diagnoses: any[];
  onEditDiagnosis: (id: string) => void;
  onDeleteDiagnosis: (id: string) => void;
  onUpdateStatus: (id: string, status: DiagnosisStatus) => void;
}

export const DiagnosisListView: React.FC<DiagnosisListViewProps> = ({
  diagnoses,
  onEditDiagnosis,
  onDeleteDiagnosis,
  onUpdateStatus
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [selectedDiagnosis, setSelectedDiagnosis] = React.useState<any>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, diagnosis: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedDiagnosis(diagnosis);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDiagnosis(null);
  };

  const handleEdit = () => {
    if (selectedDiagnosis) {
      onEditDiagnosis(selectedDiagnosis.id.toString());
    }
    handleMenuClose();
  };

  const handleDelete = () => {
    if (selectedDiagnosis) {
      onDeleteDiagnosis(selectedDiagnosis.id.toString());
    }
    handleMenuClose();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {diagnoses.length === 0 ? (
        <Box sx={{ 
          p: 3, 
          textAlign: 'center', 
          border: 1, 
          borderColor: 'grey.300',
          borderStyle: 'dashed',
          borderRadius: 2,
          color: 'text.secondary'
        }}>
          <FileTextIcon sx={{ fontSize: 32, mb: 1, opacity: 0.4 }} />
          <Typography>No diagnoses found</Typography>
        </Box>
      ) : (
        diagnoses.map((diagnosis) => (
          <Card 
            key={diagnosis.id} 
            sx={{ 
              bgcolor: 'white',
              borderRadius: 2,
              border: 1,
              borderColor: 'grey.200',
              boxShadow: 1,
              transition: 'box-shadow 0.2s ease',
              '&:hover': {
                boxShadow: 3
              }
            }}
          >
            <CardContent sx={{ p: 2, position: 'relative' }}>
              {/* Header with title and menu */}
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ flex: 1, pr: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 500, mb: 1 }}>
                    {diagnosis.name}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                    <Chip 
                      label={diagnosis.severity.charAt(0).toUpperCase() + diagnosis.severity.slice(1)}
                      size="small"
                      sx={getSeverityChipSx(diagnosis.severity)}
                    />
                    <CareGuideBadge diagnosis={diagnosis} />
                    <SnomedBadge diagnosis={diagnosis} />
                  </Box>
                </Box>
                
                {/* Dropdown menu */}
                <IconButton
                  size="small"
                  onClick={(e) => handleMenuOpen(e, diagnosis)}
                  sx={{ mt: 0.5 }}
                >
                  <MoreVerticalIcon />
                </IconButton>
              </Box>
              
              {/* Content */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Date Diagnosed
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {formatDiagnosisDate(diagnosis.diagnosisDate)}
                  </Typography>
                </Grid>
                
                {/* Resolution date for resolved diagnoses */}
                {diagnosis.status === 'resolved' && diagnosis.resolutionDate && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Date Resolved
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {formatDiagnosisDate(diagnosis.resolutionDate)}
                    </Typography>
                  </Grid>
                )}
                
                {/* Veterinarian name if available */}
                {diagnosis.veterinarianName && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Veterinarian
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {diagnosis.veterinarianName}
                    </Typography>
                  </Grid>
                )}
              </Grid>
              
              {/* Symptoms */}
              {diagnosis.symptoms.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    Symptoms
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {diagnosis.symptoms.map((symptom, index) => (
                      <Chip 
                        key={index} 
                        label={symptom.description}
                        size="small"
                        sx={{ bgcolor: '#f3e8ff', color: '#7c3aed' }}
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}
              
              {/* Possible Causes */}
              {diagnosis.possibleCauses && diagnosis.possibleCauses.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    Possible Causes
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {diagnosis.possibleCauses.map((cause, index) => (
                      <Chip 
                        key={index} 
                        label={cause}
                        size="small"
                        sx={{ bgcolor: '#dbeafe', color: '#1d4ed8' }}
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}
              
              {/* Notes */}
              {diagnosis.notes && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>
                    Notes
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {diagnosis.notes}
                  </Typography>
                </Box>
              )}
              
              {/* Action buttons for active diagnoses */}
              {diagnosis.status === 'active' && (
                <Box sx={{ mt: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                  <Button 
                    variant="outlined" 
                    size="small"
                    startIcon={<CheckSquareIcon />}
                    sx={{
                      borderColor: '#22c55e',
                      color: '#166534',
                      '&:hover': {
                        bgcolor: '#dcfce7',
                        borderColor: '#22c55e'
                      }
                    }}
                    onClick={() => onUpdateStatus(diagnosis.id, DiagnosisStatus.RESOLVED)}
                  >
                    Mark as Resolved
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        ))
      )}

      {/* Dropdown Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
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
        {selectedDiagnosis?.status === 'active' && (
          <>
            <MenuItem onClick={handleEdit} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EditIcon sx={{ fontSize: 16 }} />
              Edit
            </MenuItem>
            <Divider />
          </>
        )}
        
        <MenuItem 
          onClick={handleDelete} 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1,
            color: 'error.main'
          }}
        >
          <DeleteIcon sx={{ fontSize: 16 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};