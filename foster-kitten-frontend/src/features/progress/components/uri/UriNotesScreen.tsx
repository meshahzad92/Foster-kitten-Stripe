/**
 * File: UriNotesScreen.tsx
 * Path: src/features/progress/components/uri
 */

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardHeader,
  TextField
} from '@mui/material';
import {
  NoteAdd,
  Check,
  Thermostat
} from '@mui/icons-material';

interface UriNotesScreenProps {
  notes: string;
  onNotesChange: (notes: string) => void;
  onComplete: () => void;
  onSkip: () => void;
  disabled?: boolean;
}

const UriNotesScreen: React.FC<UriNotesScreenProps> = ({
  notes,
  onNotesChange,
  onComplete,
  onSkip,
  disabled = false
}) => {
  const [localNotes, setLocalNotes] = useState(notes);
  
  const handleNotesChange = (value: string) => {
    setLocalNotes(value);
    onNotesChange(value);
  };
  
  const handleComplete = () => {
    onComplete();
  };
  
  return (
    <Card 
      elevation={8}
      sx={{
        borderRadius: 4,
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #f0f9ff 0%, #dbeafe 100%)',
        maxHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardHeader
        avatar={<NoteAdd sx={{ color: 'white' }} />}
        title={
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Add Notes
          </Typography>
        }
        sx={{
          background: 'linear-gradient(135deg, #1e40af, #2563eb)',
          color: 'white',
          '& .MuiCardHeader-title': { color: 'white' },
          '& .MuiSvgIcon-root': { color: 'white' }
        }}
      />
      
      <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography 
          variant="body1" 
          sx={{ 
            color: '#374151', 
            mb: 3,
            textAlign: 'center'
          }}
        >
          Add any additional notes about the symptoms you observed (optional)
        </Typography>
        
        <Box sx={{ flex: 1, mb: 3 }}>
          <TextField
            value={localNotes}
            onChange={(e) => handleNotesChange(e.target.value)}
            placeholder="Add notes about these symptoms..."
            multiline
            rows={6}
            fullWidth
            variant="outlined"
            autoFocus
            disabled={disabled}
            sx={{
              backgroundColor: 'white',
              borderRadius: 2,
              '& .MuiOutlinedInput-root': {
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#2563eb'
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#1e40af'
                }
              }
            }}
          />
        </Box>
        
        <Box display="flex" flexDirection="column" gap={2}>
          <Button
            variant="contained"
            fullWidth
            startIcon={<Check />}
            onClick={handleComplete}
            disabled={disabled}
            sx={{
              backgroundColor: '#2563eb',
              color: 'white',
              py: 2,
              borderRadius: 3,
              fontWeight: 600,
              fontSize: '1rem',
              '&:hover': { 
                backgroundColor: '#1d4ed8',
                transform: 'translateY(-1px)'
              },
              '&:disabled': { opacity: 0.5 }
            }}
          >
            {localNotes.trim() ? 'Save Entry' : 'Complete Entry'}
          </Button>
          
          {!localNotes.trim() && (
            <Button
              variant="outlined"
              fullWidth
              onClick={onSkip}
              disabled={disabled}
              sx={{
                color: '#6b7280',
                borderColor: '#d1d5db',
                py: 1.5,
                borderRadius: 3,
                fontWeight: 500,
                '&:hover': { 
                  backgroundColor: '#f9fafb',
                  borderColor: '#9ca3af'
                },
                '&:disabled': { opacity: 0.5 }
              }}
            >
              Skip Notes
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default UriNotesScreen;