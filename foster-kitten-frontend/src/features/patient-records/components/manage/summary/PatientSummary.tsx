/**
 * File: PatientSummary.tsx
 * Path: src/features/patient-records/components/manage/summary
 */

// src/features/patient-records/components/manage/summary/PatientSummary.tsx

import React, { useMemo } from 'react';
import {
  Card,
  CardContent,
  Box,
  GridLegacy as Grid,
  Typography,
  LinearProgress,
  Stack,
  Paper
} from '@mui/material';
import { 
  Pets as Cat, 
  Archive, 
  CheckCircle, 
  CalendarMonth as CalendarDays, 
  Scale as Weight, 
  AccessTime as Clock 
} from '@mui/icons-material';
import type { PatientProfile } from '@/domain/patient';

interface PatientSummaryProps {
  patients: PatientProfile[];
}

const PatientSummary: React.FC<PatientSummaryProps> = ({ patients }) => {
  // Calculate summary statistics
  const summary = useMemo(() => {
    const activeCount = patients.filter(p => p.status === 'active').length;
    const completedCount = patients.filter(p => p.status === 'completed').length;
    const archivedCount = patients.filter(p => p.status === 'archived').length;
    
    // Calculate age distribution
    const ageGroups = {
      under4Weeks: 0,
      between4And8Weeks: 0,
      between8And12Weeks: 0,
      over12Weeks: 0
    };
    
    // Calculate intake distribution (last 7 days, last 30 days, older)
    const intakeGroups = {
      lastWeek: 0,
      lastMonth: 0,
      older: 0
    };
    
    const today = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(today.getDate() - 7);
    
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(today.getDate() - 30);
    
    // Process each patient
    patients.forEach(patient => {
      // Calculate age in days
      const birthDate = new Date(patient.dateOfBirth);
      const ageInDays = Math.floor((today.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));
      
      // Update age groups
      if (ageInDays < 28) {
        ageGroups.under4Weeks++;
      } else if (ageInDays < 56) {
        ageGroups.between4And8Weeks++;
      } else if (ageInDays < 84) {
        ageGroups.between8And12Weeks++;
      } else {
        ageGroups.over12Weeks++;
      }
      
      // Calculate intake recency
      const intakeDate = new Date(patient.intake.date);
      
      if (intakeDate >= oneWeekAgo) {
        intakeGroups.lastWeek++;
      } else if (intakeDate >= oneMonthAgo) {
        intakeGroups.lastMonth++;
      } else {
        intakeGroups.older++;
      }
    });
    
    return {
      totalCount: patients.length,
      activeCount,
      completedCount,
      archivedCount,
      ageGroups,
      intakeGroups
    };
  }, [patients]);

  return (
    <Card 
      sx={{ 
        bgcolor: 'white',
        borderRadius: 2,
        border: 2,
        borderColor: '#e9d5ff',
        boxShadow: 1,
        overflow: 'hidden'
      }}
    >
      <Box sx={{ px: 3, py: 2, bgcolor: '#faf5ff', borderBottom: '1px solid #e9d5ff' }}>
        <Typography variant="h6" sx={{ fontWeight: 500, color: 'text.primary' }}>
          Patient Summary
        </Typography>
      </Box>
      
      <CardContent sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* Status summary */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ bgcolor: '#f9fafb', p: 2, borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2, fontWeight: 500 }}>
                Status Distribution
              </Typography>
              
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Cat sx={{ fontSize: 16, color: '#10b981', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">Active</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.activeCount}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                      ({summary.totalCount > 0 
                        ? Math.round((summary.activeCount / summary.totalCount) * 100) 
                        : 0}%)
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CheckCircle sx={{ fontSize: 16, color: '#3b82f6', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">Completed</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.completedCount}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                      ({summary.totalCount > 0 
                        ? Math.round((summary.completedCount / summary.totalCount) * 100) 
                        : 0}%)
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Archive sx={{ fontSize: 16, color: '#6b7280', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">Archived</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.archivedCount}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                      ({summary.totalCount > 0 
                        ? Math.round((summary.archivedCount / summary.totalCount) * 100) 
                        : 0}%)
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ mt: 2 }}>
                  {summary.totalCount > 0 && (
                    <Box sx={{ display: 'flex', height: 8, borderRadius: 1, overflow: 'hidden', bgcolor: '#e5e7eb' }}>
                      <Box 
                        sx={{ 
                          bgcolor: '#10b981',
                          width: `${(summary.activeCount / summary.totalCount) * 100}%`
                        }}
                      />
                      <Box 
                        sx={{ 
                          bgcolor: '#3b82f6',
                          width: `${(summary.completedCount / summary.totalCount) * 100}%`
                        }}
                      />
                      <Box 
                        sx={{ 
                          bgcolor: '#6b7280',
                          width: `${(summary.archivedCount / summary.totalCount) * 100}%`
                        }}
                      />
                    </Box>
                  )}
                </Box>
              </Stack>
            </Paper>
          </Grid>
        
          {/* Age distribution */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ bgcolor: '#f9fafb', p: 2, borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2, fontWeight: 500 }}>
                Age Distribution
              </Typography>
              
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CalendarDays sx={{ fontSize: 16, color: '#ec4899', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">0-4 weeks</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.ageGroups.under4Weeks}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CalendarDays sx={{ fontSize: 16, color: '#7c3aed', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">4-8 weeks</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.ageGroups.between4And8Weeks}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CalendarDays sx={{ fontSize: 16, color: '#3b82f6', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">8-12 weeks</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.ageGroups.between8And12Weeks}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CalendarDays sx={{ fontSize: 16, color: '#6366f1', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">12+ weeks</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.ageGroups.over12Weeks}</Typography>
                </Box>
                
                <Box sx={{ mt: 2 }}>
                  {summary.totalCount > 0 && (
                    <Box sx={{ display: 'flex', height: 8, borderRadius: 1, overflow: 'hidden', bgcolor: '#e5e7eb' }}>
                      <Box 
                        sx={{ 
                          bgcolor: '#ec4899',
                          width: `${(summary.ageGroups.under4Weeks / summary.totalCount) * 100}%`
                        }}
                      />
                      <Box 
                        sx={{ 
                          bgcolor: '#7c3aed',
                          width: `${(summary.ageGroups.between4And8Weeks / summary.totalCount) * 100}%`
                        }}
                      />
                      <Box 
                        sx={{ 
                          bgcolor: '#3b82f6',
                          width: `${(summary.ageGroups.between8And12Weeks / summary.totalCount) * 100}%`
                        }}
                      />
                      <Box 
                        sx={{ 
                          bgcolor: '#6366f1',
                          width: `${(summary.ageGroups.over12Weeks / summary.totalCount) * 100}%`
                        }}
                      />
                    </Box>
                  )}
                </Box>
              </Stack>
            </Paper>
          </Grid>
        
          {/* Intake distribution */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ bgcolor: '#f9fafb', p: 2, borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2, fontWeight: 500 }}>
                Intake Distribution
              </Typography>
              
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Clock sx={{ fontSize: 16, color: '#10b981', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">Last 7 days</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.intakeGroups.lastWeek}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Clock sx={{ fontSize: 16, color: '#eab308', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">Last 30 days</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.intakeGroups.lastMonth}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Clock sx={{ fontSize: 16, color: '#6b7280', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">Older</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{summary.intakeGroups.older}</Typography>
                </Box>
                
                <Box sx={{ mt: 2 }}>
                  {summary.totalCount > 0 && (
                    <Box sx={{ display: 'flex', height: 8, borderRadius: 1, overflow: 'hidden', bgcolor: '#e5e7eb' }}>
                      <Box 
                        sx={{ 
                          bgcolor: '#10b981',
                          width: `${(summary.intakeGroups.lastWeek / summary.totalCount) * 100}%`
                        }}
                      />
                      <Box 
                        sx={{ 
                          bgcolor: '#eab308',
                          width: `${(summary.intakeGroups.lastMonth / summary.totalCount) * 100}%`
                        }}
                      />
                      <Box 
                        sx={{ 
                          bgcolor: '#6b7280',
                          width: `${(summary.intakeGroups.older / summary.totalCount) * 100}%`
                        }}
                      />
                    </Box>
                  )}
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default PatientSummary;