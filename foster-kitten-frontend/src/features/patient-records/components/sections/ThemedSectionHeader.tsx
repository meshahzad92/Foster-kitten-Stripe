/**
 * File: ThemedSectionHeader.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { ReactNode } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { ExpandLess, ExpandMore, Edit, Close } from '@mui/icons-material';

// Section types that align with our CSS gradient variables
export type SectionType = 
  | 'status'
  | 'vitals'
  | 'info'
  | 'treatment'
  | 'diagnosis'
  | 'default';

interface ThemedSectionHeaderProps {
  /**
   * The title of the section
   */
  title: string;
  
  /**
   * The section type, which determines the gradient styling
   */
  sectionType: SectionType;
  
  /**
   * Optional icon to display beside the title
   */
  icon?: ReactNode;
  
  /**
   * Whether the section is currently expanded
   */
  isExpanded?: boolean;
  
  /**
   * Whether the section is currently in edit mode
   */
  isEditing?: boolean;
  
  /**
   * Whether the section can be collapsed
   */
  isCollapsible?: boolean;
  
  /**
   * Whether the section can be edited
   */
  isEditable?: boolean;
  
  /**
   * Function to handle toggling the expanded state
   */
  onToggleExpanded?: () => void;
  
  /**
   * Function to handle toggling the edit state
   */
  onToggleEdit?: () => void;
  
  /**
   * Additional content to display in the header
   */
  headerContent?: ReactNode;
  
  /**
   * Additional CSS classes
   */
  className?: string;
}

/**
 * A themed header for patient record sections using Material Design 3
 */
export const ThemedSectionHeader: React.FC<ThemedSectionHeaderProps> = ({
  title,
  sectionType = 'default',
  icon,
  isExpanded = true,
  isEditing = false,
  isCollapsible = true,
  isEditable = false,
  onToggleExpanded,
  onToggleEdit,
  headerContent,
  className = ''
}) => {
  // Handle expand/collapse
  const handleToggleExpanded = () => {
    if (isCollapsible && onToggleExpanded) {
      onToggleExpanded();
    }
  };
  
  // Handle edit toggle
  const handleToggleEdit = () => {
    if (isEditable && onToggleEdit) {
      onToggleEdit();
    }
  };
  
  return (
    <Box 
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 2,
        bgcolor: '#f3e8ff', // Consistent light purple background
        borderTopLeftRadius: 2,
        borderTopRightRadius: 2
      }}
      className={className}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {icon && (
          <Box sx={{ color: '#7c3aed', display: 'flex', alignItems: 'center' }}>
            {icon}
          </Box>
        )}
        <Typography variant="h6" sx={{ fontWeight: 500, color: 'text.primary' }}>
          {title}
        </Typography>
      </Box>
      
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {headerContent}
        
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {isEditable && onToggleEdit && (
            <IconButton
              onClick={handleToggleEdit}
              size="small"
              sx={{
                color: '#7c3aed',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.5)'
                }
              }}
              aria-label={isEditing ? "Cancel editing" : "Edit"}
            >
              {isEditing ? <Close fontSize="small" /> : <Edit fontSize="small" />}
            </IconButton>
          )}
          
          {isCollapsible && onToggleExpanded && (
            <IconButton
              onClick={handleToggleExpanded}
              size="small"
              sx={{
                color: '#7c3aed',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.5)'
                }
              }}
              aria-label={isExpanded ? "Collapse" : "Expand"}
            >
              {isExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
            </IconButton>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default ThemedSectionHeader;