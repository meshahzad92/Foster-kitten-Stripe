/**
 * File: SnomedBadge.tsx
 * Path: src/features/patient-records/snomed
 */


/**
 * File: SnomedBadge.tsx
 * Path: src/features/patient-records/components/snomed
 * 
 * Badge component to indicate SNOMED CT data availability with full-screen modal
 */

import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
  Typography,
  Box,
  Stack
} from '@mui/material';
import { 
  Info as InfoIcon 
} from '@mui/icons-material';
import { RichCondition } from '@/domain/diagnosis/snomed-types';
import { Diagnosis } from '@/domain/diagnosis/types';
import { 
  enrichDiagnosis, 
  hasSnomedDataForDiagnosis
} from '@/services/diagnosis/SnomedEnrichmentService';
import { getReadableDescription } from '@/services/diagnosis/descriptions';
import { SnomedMapping } from '@/domain/diagnosis/snomed-types';

interface SnomedBadgeProps {
  diagnosis: Diagnosis;
  size?: 'small' | 'normal';
  className?: string;
}

export const SnomedBadge: React.FC<SnomedBadgeProps> = ({ 
  diagnosis, 
  size = 'small',
  className = ''
}) => {
  // Only show for diagnoses with SNOMED data
  if (!diagnosis || !hasSnomedDataForDiagnosis(diagnosis)) {
    return null;
  }
  
  // Get enriched data
  const richDiagnosis = enrichDiagnosis(diagnosis);
  
  // Extract the SnomedMapping properties from the RichCondition
  const snomedMapping: SnomedMapping = {
    conceptId: richDiagnosis.conceptId || null,
    fullySpecifiedName: richDiagnosis.fullySpecifiedName || '',
    synonyms: richDiagnosis.synonyms || [],
    relatedConcepts: richDiagnosis.relatedConcepts,
    isCustomConcept: richDiagnosis.isCustomConcept
  };
  
  // Pass the correct SnomedMapping object to getReadableDescription
  const description = richDiagnosis ? getReadableDescription(snomedMapping) : '';
  const isCustomConcept = richDiagnosis.isCustomConcept;
  
  const sizeClasses = size === 'small' ? 'text-xs px-1 py-0' : 'text-xs px-2 py-0.5';
  
  // State for open/close
  const [isOpen, setIsOpen] = React.useState(false);
  
  const badgeLabel = isCustomConcept ? "SNOMED+" : "SNOMED";
  
  return (
    <>
      <Box 
        component="span"
        role="button"
        tabIndex={0}
        aria-label="Show SNOMED information"
        onClick={() => setIsOpen(true)}
        sx={{ display: 'inline-block', ml: 1, cursor: 'help' }}
      >
        <Chip 
          variant="outlined"
          size={size === 'small' ? 'small' : 'medium'}
          icon={<InfoIcon sx={{ fontSize: '12px !important' }} />}
          label={badgeLabel}
          className="snomed-badge"
          sx={{
            fontSize: size === 'small' ? '0.75rem' : '0.875rem',
            height: size === 'small' ? 'auto' : undefined,
            bgcolor: isCustomConcept ? '#faf5ff' : '#eff6ff',
            color: isCustomConcept ? '#7c3aed' : '#2563eb',
            borderColor: isCustomConcept ? '#e9d5ff' : '#bfdbfe',
            '&:hover': {
              bgcolor: isCustomConcept ? '#f3e8ff' : '#dbeafe'
            },
            '& .MuiChip-icon': {
              fontSize: '12px',
              color: 'inherit'
            }
          }}
        />
      </Box>
      
      <Dialog 
        open={isOpen} 
        onClose={() => setIsOpen(false)}
        maxWidth="md"
        fullWidth
        fullScreen
        sx={{
          '& .MuiDialog-paper': {
            margin: 0,
            maxHeight: '100vh',
            borderRadius: { xs: 0, sm: 2 }
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            background: isCustomConcept 
              ? 'linear-gradient(to right, #7c3aed, #6d28d9)' 
              : 'linear-gradient(to right, #2563eb, #1d4ed8)',
            color: 'white',
            p: 3
          }}
        >
          <Typography variant="h5" component="div" sx={{ fontWeight: 600 }}>
            {isCustomConcept ? "SNOMED+ Mapping" : "SNOMED CT"}: {richDiagnosis.fullySpecifiedName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 1 }}>
            {isCustomConcept 
              ? "Shelter medicine term with SNOMED CT relationships" 
              : "Standardized medical terminology"}
          </Typography>
        </DialogTitle>
        
        <DialogContent sx={{ p: 3, overflowY: 'auto' }}>
          <Stack spacing={3}>
            {/* Description section */}
            <Box sx={{ pb: 2, borderBottom: '1px solid #f3f4f6' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
                Description
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
                {description}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                {isCustomConcept 
                  ? "Custom concept linked to SNOMED CT relationships"
                  : `SNOMED CT ID: ${richDiagnosis.conceptId}`}
              </Typography>
            </Box>
            
            {/* Synonyms section */}
            {richDiagnosis.synonyms && richDiagnosis.synonyms.length > 0 && (
              <Box sx={{ pb: 2, borderBottom: '1px solid #f3f4f6' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}>
                  Also known as:
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                  {richDiagnosis.synonyms.map((synonym, index) => (
                    <Chip
                      key={index}
                      label={synonym}
                      size="small"
                      sx={{
                        bgcolor: '#eff6ff',
                        color: '#2563eb',
                        fontSize: '0.75rem'
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            )}
            
            {/* Clinical relationships section */}
            {richDiagnosis.relatedConcepts && richDiagnosis.relatedConcepts.length > 0 && (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}>
                  {isCustomConcept ? "Related SNOMED CT concepts:" : "Clinical relationships:"}
                </Typography>
                <Stack spacing={2}>
                  {richDiagnosis.relatedConcepts.map((concept, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Chip
                        label={concept.relationshipType}
                        size="small"
                        sx={{
                          bgcolor: '#f3f4f6',
                          color: 'text.secondary',
                          fontSize: '0.75rem',
                          fontWeight: 500
                        }}
                      />
                      <Typography variant="body2" color="text.primary">
                        {concept.name}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        </DialogContent>
        
        <DialogActions 
          sx={{ 
            px: 3, 
            py: 2, 
            borderTop: '1px solid #f3f4f6',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <InfoIcon sx={{ fontSize: 20, color: isCustomConcept ? '#7c3aed' : '#2563eb' }} />
            <Typography variant="body2" color="text.secondary">
              {isCustomConcept 
                ? "Shelter medicine term with SNOMED links" 
                : "Connected to global medical standards"}
            </Typography>
          </Box>
          
          <Button 
            onClick={() => setIsOpen(false)}
            variant="contained"
            sx={{
              bgcolor: isCustomConcept ? '#7c3aed' : '#2563eb',
              '&:hover': {
                bgcolor: isCustomConcept ? '#6d28d9' : '#1d4ed8'
              }
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SnomedBadge;