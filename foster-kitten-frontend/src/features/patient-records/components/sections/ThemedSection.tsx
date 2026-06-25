/**
 * File: ThemedSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState, ReactNode } from 'react';
import { Card, Box } from '@mui/material';
import { ThemedSectionHeader, SectionType } from './ThemedSectionHeader';

interface ThemedSectionProps {
  /**
   * The title of the section
   */
  title: string;
  
  /**
   * The child content of the section
   */
  children: ReactNode;
  
  /**
   * The section type, which determines the styling
   */
  sectionType: SectionType;
  
  /**
   * Optional icon to display beside the title
   */
  icon?: ReactNode;
  
  /**
   * Whether the section is currently in edit mode
   */
  isEditing?: boolean;
  
  /**
   * Function to toggle edit mode
   */
  onEditToggle?: (isEditing: boolean) => void;
  
  /**
   * Whether the section is expanded by default
   */
  defaultExpanded?: boolean;
  
  /**
   * Whether the section can be collapsed
   */
  isCollapsible?: boolean;
  
  /**
   * Content to display when the section is collapsed
   */
  collapsedContent?: ReactNode;
  
  /**
   * Additional CSS classes
   */
  className?: string;
  
  /**
   * Additional header content
   */
  headerContent?: ReactNode;
}

/**
 * A themed section component for patient records that uses CSS variables for styling
 */
export const ThemedSection: React.FC<ThemedSectionProps> = ({
  title,
  children,
  sectionType,
  icon,
  isEditing = false,
  onEditToggle,
  defaultExpanded = true,
  isCollapsible = true,
  collapsedContent,
  className = '',
  headerContent
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Toggle expanded state
  const handleToggleExpanded = () => {
    if (isCollapsible) {
      setIsExpanded(!isExpanded);
    }
  };

  // Toggle edit state
  const handleToggleEdit = () => {
    if (onEditToggle) {
      onEditToggle(!isEditing);
    }
  };
  
  return (
    <Card 
      variant="outlined"
      sx={{
        overflow: 'hidden',
        borderColor: '#c4b5fd', // purple-300 for consistent theming
        borderWidth: 2,
        '&:hover': {
          boxShadow: 2
        }
      }}
      className={className}
    >
      {/* Themed header */}
      <ThemedSectionHeader
        title={title}
        sectionType={sectionType}
        icon={icon}
        isExpanded={isExpanded}
        isEditing={isEditing}
        isCollapsible={isCollapsible}
        isEditable={!!onEditToggle}
        onToggleExpanded={handleToggleExpanded}
        onToggleEdit={handleToggleEdit}
        headerContent={headerContent}
      />

      {/* Collapsed content */}
      {!isExpanded && isCollapsible && collapsedContent && (
        <Box sx={{ px: 2, pb: 2, pt: 1 }}>
          {collapsedContent}
        </Box>
      )}

      {/* Main content, shown only when expanded */}
      {(isExpanded || !isCollapsible) && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </Card>
  );
};

export default ThemedSection;