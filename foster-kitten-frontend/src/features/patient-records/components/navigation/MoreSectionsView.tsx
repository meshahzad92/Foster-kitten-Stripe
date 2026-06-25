/**
 * File: MoreSectionsView.tsx
 * Path: src/features/patient-records/components/navigation
 */

import React from 'react';
import { 
  Info, MonitorHeart, ShowChart, Image, MedicalServices, People
} from '@mui/icons-material';
import { MoreSectionsViewProps } from '../../types/tabNavigationTypes';
import { Box, Typography, ButtonBase, GridLegacy as Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';

// Map of icon names to actual icon components with the styling for this view
const iconMap: Record<string, React.ReactNode> = {
  "Info": <Info sx={{ fontSize: 24, color: '#7c3aed' }} />,
  "HeartPulse": <MonitorHeart sx={{ fontSize: 24, color: '#7c3aed' }} />,
  "Activity": <ShowChart sx={{ fontSize: 24, color: '#7c3aed' }} />,
  "Image": <Image sx={{ fontSize: 24, color: '#7c3aed' }} />,
  "Stethoscope": <MedicalServices sx={{ fontSize: 24, color: '#7c3aed' }} />,
  "Users": <People sx={{ fontSize: 24, color: '#7c3aed' }} />
};

export const MoreSectionsView: React.FC<MoreSectionsViewProps> = ({
  tabs,
  activeTab,
  onSelectTab
}) => {
  const navigate = useNavigate();
  
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 500, color: 'text.primary' }}>
        All Sections
      </Typography>
      
      <Grid container spacing={2}>
        {tabs.map(tab => {
          // Get the icon from our map
          const icon = iconMap[tab.icon];
          
          return (
            <Grid item xs={6} md={4} lg={3} key={tab.id}>
              <ButtonBase
                onClick={() => onSelectTab(tab.id)}
                disabled={tab.disabled}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 2,
                  borderRadius: 2,
                  border: 2,
                  borderColor: activeTab === tab.id ? '#7c3aed' : 'divider',
                  backgroundColor: activeTab === tab.id ? '#f3e8ff' : 'background.paper',
                  opacity: tab.disabled ? 0.5 : 1,
                  transition: 'all 0.2s',
                  width: '100%',
                  '&:hover': {
                    boxShadow: 2,
                    backgroundColor: activeTab === tab.id ? '#f3e8ff' : 'grey.50'
                  },
                  '&:focus': {
                    outline: 'none',
                    ring: 2,
                    ringColor: 'primary.main'
                  }
                }}
              >
                {icon && (
                  <Box sx={{ 
                    p: 1.5, 
                    mb: 1, 
                    borderRadius: '50%', 
                    backgroundColor: '#e9d5ff' 
                  }}>
                    {icon}
                  </Box>
                )}
                <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                  {tab.label}
                </Typography>
                {tab.description && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center', mt: 0.5 }}>
                    {tab.description}
                  </Typography>
                )}
              </ButtonBase>
            </Grid>
          );
        })}
        
        {/* Manage Patients option */}
        <Grid item xs={6} md={4} lg={3}>
          <ButtonBase
            onClick={() => navigate('/patients/manage')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              p: 2,
              borderRadius: 2,
              border: 2,
              borderColor: 'divider',
              backgroundColor: 'background.paper',
              transition: 'all 0.2s',
              width: '100%',
              '&:hover': {
                boxShadow: 2,
                backgroundColor: 'grey.50'
              },
              '&:focus': {
                outline: 'none',
                ring: 2,
                ringColor: 'primary.main'
              }
            }}
          >
            <Box sx={{ 
              p: 1.5, 
              mb: 1, 
              borderRadius: '50%', 
              backgroundColor: '#e9d5ff' 
            }}>
              {iconMap["Users"]}
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
              Manage Patients
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center', mt: 0.5 }}>
              View and organize all patients
            </Typography>
          </ButtonBase>
        </Grid>
      </Grid>
      
      <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
        Click on a section to view its content.
      </Typography>
    </Box>
  );
};

export default MoreSectionsView;