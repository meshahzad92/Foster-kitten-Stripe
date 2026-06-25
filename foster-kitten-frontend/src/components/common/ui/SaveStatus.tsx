/**
 * File: SaveStatus.tsx
 * Path: src/components/common/ui
 */

import { LinearProgress, Box } from "@mui/material";
import { CheckCircle, Warning } from "@mui/icons-material";
import { CircularProgress } from "@mui/material";
import React, { useEffect, useState } from "react";

interface SaveStatusProps {
  status: 'idle' | 'saving' | 'saved' | 'error';
  className?: string;
}

export const SaveStatus: React.FC<SaveStatusProps> = ({ status, className }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (status === 'saving') {
      setProgress(0);
      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(timer);
            return 90;
          }
          return prev + 10;
        });
      }, 300);
      
      return () => clearInterval(timer);
    } else if (status === 'saved') {
      setProgress(100);
    }
  }, [status]);

  return (
    <Box
      className={className}
      role="status"
      aria-live="polite"
      sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'flex-end', 
        gap: 1 
      }}
    >
      {status === 'saving' && (
        <>
          <CircularProgress size={16} sx={{ color: 'text.secondary' }} />
          <LinearProgress 
            variant="determinate" 
            value={progress} 
            sx={{ width: 96, height: 2 }} 
          />
        </>
      )}
      {status === 'saved' && (
        <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: 'success.main' }}>
          <CheckCircle sx={{ fontSize: 16, mr: 0.5 }} />
          Saved
        </Box>
      )}
      {status === 'error' && (
        <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: 'error.main' }}>
          <Warning sx={{ fontSize: 16, mr: 0.5 }} />
          Error saving
        </Box>
      )}
      {/* Don't render anything for idle state */}
    </Box>
  );
};

export default SaveStatus;