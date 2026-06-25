import React, { useState } from 'react';
import {
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Tabs,
  Tab,
  Button,
  Box,
  Typography,
  Alert,
  List,
  ListItem,
  ListItemText,
  Paper,
  IconButton,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  MenuBook,
  Warning,
  Visibility,
  Water,
  Thermostat,
  Description,
  Favorite,
  Close
} from '@mui/icons-material';
import { Diagnosis } from '@/domain/diagnosis/types';
import { careGuideService } from '@/services/diagnosis/CareGuideService';
import SafeArea from '@/components/common/layout/SafeArea';

interface CareGuideBadgeProps {
  diagnosis: Diagnosis;
  size?: 'small' | 'normal';
  className?: string;
}

// Function to render text with paragraph breaks
const renderWithParagraphs = (text: string) => {
  // Split the text by double newlines (paragraph breaks)
  const paragraphs = text.split(/\n\n+/);
  
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <Typography key={index} variant="body1" sx={{ color: '#616161', mb: 2 }}>
          {paragraph}
        </Typography>
      ))}
    </>
  );
};

export const CareGuideBadge: React.FC<CareGuideBadgeProps> = ({ 
  diagnosis, 
  size = 'small',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Pass the entire diagnosis object to get the care guide
  const careGuide = careGuideService.getCareGuide(diagnosis);

  // Don't render anything if no care guide exists for this diagnosis
  if (!careGuide) {
    return null;
  }
  
  // Find emergency symptoms for warning banner
  const emergencySymptoms = careGuide.symptoms.filter(symptom => symptom.severity === 'emergency');
  
  // Group care instructions by importance
  const essentialInstructions = careGuide.careInstructions.filter(
    instruction => instruction.importance === 'essential'
  );
  const recommendedInstructions = careGuide.careInstructions.filter(
    instruction => instruction.importance === 'recommended'
  );
  const optionalInstructions = careGuide.careInstructions.filter(
    instruction => instruction.importance === 'optional'
  );

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
  };
  
  return (
    <>
      <Chip
        icon={<MenuBook sx={{ fontSize: 12 }} />}
        label="Care Guide"
        onClick={() => setIsOpen(true)}
        size={size === 'small' ? 'small' : 'medium'}
        className="care-guide-badge"
        sx={{
          ml: 1,
          backgroundColor: '#f0fdfa', // teal-50
          color: '#0f766e', // teal-700
          border: '1px solid #5eead4', // teal-200
          fontSize: size === 'small' ? '0.75rem' : '0.875rem',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: '#ccfbf1', // teal-100
          }
        }}
      />
      
      <Dialog 
        open={isOpen} 
        onClose={() => setIsOpen(false)}
        fullScreen={fullScreen}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            height: fullScreen ? '100vh' : '90vh',
            borderRadius: fullScreen ? 0 : 2
          }
        }}
      >
        {/* Hidden title for accessibility */}
        <DialogTitle sx={{ display: 'none' }}>
          Care Guide: {diagnosis.name}
        </DialogTitle>

        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>

          {/* Visual header with SafeArea support */}
          <SafeArea position="top">
            <Box
              sx={{
                background: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)', // teal-500 to cyan-500
                color: 'white',
                p: 3,
                position: 'relative',
                flexShrink: 0
              }}
            >
              <IconButton
                onClick={() => setIsOpen(false)}
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                <Close />
              </IconButton>
              
              <Box sx={{ pr: 6 }}>
                <Typography variant="h5" sx={{ fontWeight: 500, color: 'white' }}>
                  Care Guide: {diagnosis.name}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 1 }}>
                  Practical guidance for caring for kittens with this condition
                </Typography>
              </Box>
            </Box>
          </SafeArea>

          {/* Content area - make this scrollable */}
          <Box sx={{ 
            backgroundColor: 'white', 
            overflow: 'auto', 
            flex: 1,
            minHeight: 0 // Important for flex scrolling
          }}>
            {/* Emergency warning if applicable */}
            {emergencySymptoms.length > 0 && (
              <Alert 
                severity="error" 
                icon={<Warning />}
                sx={{ 
                  mx: 3, 
                  mt: 3,
                  backgroundColor: '#fef2f2', // red-50
                  border: '1px solid #fecaca', // red-200
                  '& .MuiAlert-icon': {
                    color: '#ef4444' // red-500
                  }
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#991b1b', mb: 1 }}>
                  Emergency Warning
                </Typography>
                <Typography variant="body2" sx={{ color: '#b91c1c', mb: 1 }}>
                  This condition can have serious complications. Seek veterinary care immediately if you notice:
                </Typography>
                <List dense sx={{ mt: 1 }}>
                  {emergencySymptoms.map((symptom, index) => (
                    <ListItem key={index} sx={{ py: 0, px: 0 }}>
                      <ListItemText 
                        primary={`• ${symptom.description}`}
                        primaryTypographyProps={{ variant: 'body2', sx: { color: '#b91c1c' } }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Alert>
            )}

            {/* Main content with tabs */}
            <Box sx={{ 
              borderBottom: 1, 
              borderColor: 'divider', 
              px: 3, 
              pt: 2,
              position: 'sticky',
              top: 0,
              backgroundColor: 'white',
              zIndex: 1,
              flexShrink: 0
            }}>
              <Tabs 
                value={activeTab}
                onChange={handleTabChange} 
                variant="fullWidth"
                sx={{
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 500
                  }
                }}
              >
                <Tab label="Overview" value="overview" />
                <Tab label="Symptoms" value="symptoms" />
                <Tab label="Care Instructions" value="care" />
              </Tabs>
            </Box>

              {/* Tab Content Container */}
              <Box sx={{ flex: 1, overflow: 'auto' }}>
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <Box sx={{ p: 3 }}>
                <Paper 
                  sx={{ 
                    p: 2, 
                    backgroundColor: '#ecfeff', // cyan-50
                    border: '1px solid #a7f3d0', // cyan-100
                    borderRadius: 2,
                    mb: 3
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 500, color: '#155e75', mb: 1 }}>
                    What is {diagnosis.name}?
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#164e63' }}>
                    {careGuide.definition}
                  </Typography>
                </Paper>

                <Box sx={{ mb: 3 }}>
                  {renderWithParagraphs(careGuide.description)}
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                  <Paper 
                    sx={{ 
                      p: 2, 
                      backgroundColor: '#f0fdfa', // teal-50
                      border: '1px solid #5eead4', // teal-100
                      borderRadius: 2
                    }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, color: '#115e59', display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Visibility sx={{ mr: 1, fontSize: 20 }} />
                      Key Facts
                    </Typography>
                    <List dense>
                      <ListItem sx={{ px: 0, py: 0.5 }}>
                        <ListItemText 
                          primary={
                            <Box sx={{ display: 'flex' }}>
                              <Typography variant="body2" sx={{ fontWeight: 500, color: '#0f766e', mr: 1 }}>
                                Is it contagious?
                              </Typography>
                              <Typography variant="body2">
                                {careGuide.isContagious ? 'Yes, to other cats' : 'No'}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      <ListItem sx={{ px: 0, py: 0.5 }}>
                        <ListItemText 
                          primary={
                            <Box sx={{ display: 'flex' }}>
                              <Typography variant="body2" sx={{ fontWeight: 500, color: '#0f766e', mr: 1 }}>
                                Is it treatable?
                              </Typography>
                              <Typography variant="body2">
                                {careGuide.isTreatable ? 'Yes, with proper care' : 'Limited treatment options'}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                    </List>
                  </Paper>

                  <Paper 
                    sx={{ 
                      p: 2, 
                      backgroundColor: '#ecfeff', // cyan-50
                      border: '1px solid #a7f3d0', // cyan-100
                      borderRadius: 2
                    }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, color: '#155e75', display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Water sx={{ mr: 1, fontSize: 20 }} />
                      Supplies Needed
                    </Typography>
                    {careGuide.requiredSupplies ? (
                      <List dense>
                        {careGuide.requiredSupplies.map((supply, index) => (
                          <ListItem key={index} sx={{ px: 0, py: 0.25 }}>
                            <ListItemText 
                              primary={`• ${supply}`}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    ) : (
                      <Typography variant="body2">No special supplies required</Typography>
                    )}
                  </Paper>
                </Box>
                </Box>
              )}

              {/* Symptoms Tab */}
              {activeTab === 'symptoms' && (
                <Box sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>
                  Signs & Symptoms
                </Typography>
                <Typography variant="body1" sx={{ color: '#616161', mb: 3 }}>
                  These are the common symptoms of {diagnosis.name} and how they affect your cat:
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {careGuide.symptoms.map((symptom, index) => {
                    const severityColors = {
                      mild: { border: '#4ade80', bg: '#f0fdf4', text: '#15803d', chip: '#dcfce7' },
                      moderate: { border: '#fbbf24', bg: '#fffbeb', text: '#d97706', chip: '#fef3c7' },
                      severe: { border: '#fb923c', bg: '#fff7ed', text: '#ea580c', chip: '#fed7aa' },
                      emergency: { border: '#ef4444', bg: '#fef2f2', text: '#dc2626', chip: '#fecaca' }
                    };
                    
                    const colors = severityColors[symptom.severity as keyof typeof severityColors];
                    
                    return (
                      <Paper
                        key={index}
                        sx={{
                          borderLeft: `4px solid ${colors.border}`,
                          backgroundColor: colors.bg,
                          p: 2
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                            {symptom.description}
                          </Typography>
                          <Chip
                            label={symptom.severity}
                            size="small"
                            sx={{
                              backgroundColor: colors.chip,
                              color: colors.text,
                              border: `1px solid ${colors.border}`,
                              textTransform: 'capitalize'
                            }}
                          />
                        </Box>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                          <Typography variant="body2" sx={{ color: '#6b7280' }}>
                            <Typography component="span" sx={{ fontWeight: 500 }}>Impact:</Typography> {symptom.impact}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#6b7280' }}>
                            <Typography component="span" sx={{ fontWeight: 500 }}>What to look for:</Typography> {symptom.observation}
                          </Typography>
                          <Typography variant="body2">
                            <Typography component="span" sx={{ fontWeight: 500, color: '#dc2626' }}>When to see a vet:</Typography> {symptom.needsVetWhen}
                          </Typography>
                        </Box>
                      </Paper>
                    );
                  })}
                </Box>
                </Box>
              )}

              {/* Care Instructions Tab */}
              {activeTab === 'care' && (
                <Box sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>
                  Care Instructions
                </Typography>
                <Typography variant="body1" sx={{ color: '#616161', mb: 3 }}>
                  Follow these guidelines to care for your cat with {diagnosis.name}:
                </Typography>

                {essentialInstructions.length > 0 && (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, color: '#be185d', display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Thermostat sx={{ mr: 1, fontSize: 20 }} />
                      Essential Care
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {essentialInstructions.map((instruction, index) => (
                        <Paper key={index} sx={{ backgroundColor: '#fdf2f8', border: '1px solid #fce7f3', borderRadius: 2, p: 2 }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 500, color: '#9f1239' }}>
                              {instruction.title}
                            </Typography>
                            {instruction.frequency && (
                              <Box
                                sx={{
                                  backgroundColor: '#fce7f3',
                                  color: '#be185d',
                                  border: '1px solid #f9a8d4',
                                  borderRadius: '16px',
                                  px: 1.5,
                                  py: 0.5,
                                  alignSelf: 'flex-start',
                                  fontSize: '0.8125rem',
                                  lineHeight: 1.5,
                                  maxWidth: '100%'
                                }}
                              >
                                <Typography 
                                  variant="caption" 
                                  sx={{ 
                                    color: 'inherit',
                                    wordBreak: 'break-word',
                                    whiteSpace: 'normal'
                                  }}
                                >
                                  {instruction.frequency}
                                </Typography>
                              </Box>
                            )}
                          </Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: '#616161', 
                              mt: 2,
                              wordBreak: 'break-word',
                              overflowWrap: 'break-word',
                              hyphens: 'auto',
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {instruction.description}
                          </Typography>
                          {instruction.caution && (
                            <Box sx={{ mt: 2, display: 'flex', alignItems: 'flex-start' }}>
                              <Warning sx={{ fontSize: 16, color: '#f59e0b', mt: 0.25, mr: 1, flexShrink: 0 }} />
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  color: '#d97706',
                                  wordBreak: 'break-word',
                                  overflowWrap: 'break-word',
                                  hyphens: 'auto'
                                }}
                              >
                                {instruction.caution}
                              </Typography>
                            </Box>
                          )}
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                )}

                {recommendedInstructions.length > 0 && (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, color: '#1d4ed8', display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Favorite sx={{ mr: 1, fontSize: 20 }} />
                      Recommended Care
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {recommendedInstructions.map((instruction, index) => (
                        <Paper key={index} sx={{ backgroundColor: '#eff6ff', border: '1px solid #dbeafe', borderRadius: 2, p: 2 }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 500, color: '#1e40af' }}>
                              {instruction.title}
                            </Typography>
                            {instruction.frequency && (
                              <Box
                                sx={{
                                  backgroundColor: '#dbeafe',
                                  color: '#1d4ed8',
                                  border: '1px solid #93c5fd',
                                  borderRadius: '16px',
                                  px: 1.5,
                                  py: 0.5,
                                  alignSelf: 'flex-start',
                                  fontSize: '0.8125rem',
                                  lineHeight: 1.5,
                                  maxWidth: '100%'
                                }}
                              >
                                <Typography 
                                  variant="caption" 
                                  sx={{ 
                                    color: 'inherit',
                                    wordBreak: 'break-word',
                                    whiteSpace: 'normal'
                                  }}
                                >
                                  {instruction.frequency}
                                </Typography>
                              </Box>
                            )}
                          </Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: '#616161', 
                              mt: 2,
                              wordBreak: 'break-word',
                              overflowWrap: 'break-word',
                              hyphens: 'auto',
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {instruction.description}
                          </Typography>
                          {instruction.caution && (
                            <Box sx={{ mt: 2, display: 'flex', alignItems: 'flex-start' }}>
                              <Warning sx={{ fontSize: 16, color: '#f59e0b', mt: 0.25, mr: 1, flexShrink: 0 }} />
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  color: '#d97706',
                                  wordBreak: 'break-word',
                                  overflowWrap: 'break-word',
                                  hyphens: 'auto'
                                }}
                              >
                                {instruction.caution}
                              </Typography>
                            </Box>
                          )}
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                )}

                {optionalInstructions.length > 0 && (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, color: '#6b7280', display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Description sx={{ mr: 1, fontSize: 20 }} />
                      Optional Care
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {optionalInstructions.map((instruction, index) => (
                        <Paper key={index} sx={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 2, p: 2 }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 500, color: '#374151' }}>
                              {instruction.title}
                            </Typography>
                            {instruction.frequency && (
                              <Box
                                sx={{
                                  backgroundColor: '#f3f4f6',
                                  color: '#6b7280',
                                  border: '1px solid #d1d5db',
                                  borderRadius: '16px',
                                  px: 1.5,
                                  py: 0.5,
                                  alignSelf: 'flex-start',
                                  fontSize: '0.8125rem',
                                  lineHeight: 1.5,
                                  maxWidth: '100%'
                                }}
                              >
                                <Typography 
                                  variant="caption" 
                                  sx={{ 
                                    color: 'inherit',
                                    wordBreak: 'break-word',
                                    whiteSpace: 'normal'
                                  }}
                                >
                                  {instruction.frequency}
                                </Typography>
                              </Box>
                            )}
                          </Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: '#616161', 
                              mt: 2,
                              wordBreak: 'break-word',
                              overflowWrap: 'break-word',
                              hyphens: 'auto',
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {instruction.description}
                          </Typography>
                          {instruction.caution && (
                            <Box sx={{ mt: 2, display: 'flex', alignItems: 'flex-start' }}>
                              <Warning sx={{ fontSize: 16, color: '#f59e0b', mt: 0.25, mr: 1, flexShrink: 0 }} />
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  color: '#d97706',
                                  wordBreak: 'break-word',
                                  overflowWrap: 'break-word',
                                  hyphens: 'auto'
                                }}
                              >
                                {instruction.caution}
                              </Typography>
                            </Box>
                          )}
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                )}
                </Box>
              )}
              </Box>
          </Box>
        </DialogContent>

        {/* Footer */}
        <DialogActions sx={{ p: 0 }}>
          <SafeArea position="bottom">
            <Box 
              sx={{ 
                backgroundColor: 'white', 
                px: 3, 
                py: 2, 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2,
                borderTop: '1px solid #f3f4f6',
                position: 'sticky',
                bottom: 0
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                <MenuBook sx={{ fontSize: 20, color: '#14b8a6', mr: 1 }} />
                <Typography variant="body2" sx={{ color: '#616161' }}>
                  Connected to clinical care guidelines
                </Typography>
              </Box>
              <Button
                onClick={() => setIsOpen(false)}
                variant="contained"
                sx={{
                  backgroundColor: '#0d9488', // teal-600
                  flexShrink: 0,
                  '&:hover': {
                    backgroundColor: '#0f766e' // teal-700
                  }
                }}
              >
                Close
              </Button>
            </Box>
          </SafeArea>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CareGuideBadge;