/**
 * File: EmailChangeSection.tsx
 * Path: src/features/account/components
 */

// src/features/account/components/EmailChangeSection.tsx

import React, { useState } from 'react';
import { EmailChangeData } from '../hooks/useAccountManagement';
import { Button, TextField, Alert, Typography, Divider, Box } from '@mui/material';

interface EmailChangeSectionProps {
  currentEmail: string;
  emailError: string;
  emailSuccess: string;
  onEmailChange: (data: EmailChangeData) => Promise<void>;
}

const EmailChangeSection: React.FC<EmailChangeSectionProps> = ({
  currentEmail,
  emailError,
  emailSuccess,
  onEmailChange
}) => {
  const [formData, setFormData] = useState<EmailChangeData>({
    currentPassword: '',
    newEmail: '',
    confirmEmail: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.newEmail !== formData.confirmEmail) {
      return; // Form validation will handle this
    }
    
    try {
      setIsSubmitting(true);
      await onEmailChange(formData);
      
      // Form is reset by the hook on successful submission
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if emails match for validation
  const emailsMatch = !formData.newEmail || !formData.confirmEmail || formData.newEmail === formData.confirmEmail;
  
  // Form validation
  const isFormValid = 
    formData.currentPassword && 
    formData.newEmail && 
    formData.confirmEmail && 
    emailsMatch;

  return (
    <div>
      <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
        Change Email Address
      </Typography>
      <Divider sx={{ mb: 3 }} />
      
      <Box sx={{ mt: 3 }}>
      
      {emailError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {emailError}
        </Alert>
      )}
      
      {emailSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {emailSuccess}
        </Alert>
      )}
      
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'center' }}>
            <Typography component="label" htmlFor="current-email" sx={{ fontWeight: 500 }}>
              Current Email
            </Typography>
            <TextField
              id="current-email"
              type="email"
              value={currentEmail}
              size="small"
              variant="outlined"
              disabled
              sx={{
                '& .MuiInputBase-root': {
                  bgcolor: '#f9fafb',
                  color: '#6b7280'
                }
              }}
            />
          </Box>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'center' }}>
            <Typography component="label" htmlFor="current-password" sx={{ fontWeight: 500 }}>
              Current Password
            </Typography>
            <TextField
              id="current-password"
              name="currentPassword"
              type="password"
              value={formData.currentPassword}
              onChange={handleChange}
              required
              size="small"
              variant="outlined"
              autoComplete="current-password"
            />
          </Box>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'center' }}>
            <Typography component="label" htmlFor="new-email" sx={{ fontWeight: 500 }}>
              New Email
            </Typography>
            <TextField
              id="new-email"
              name="newEmail"
              type="email"
              value={formData.newEmail}
              onChange={handleChange}
              required
              size="small"
              variant="outlined"
              autoComplete="email"
            />
          </Box>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'center' }}>
            <Typography component="label" htmlFor="confirm-email" sx={{ fontWeight: 500 }}>
              Confirm New Email
            </Typography>
            <Box>
              <TextField
                id="confirm-email"
                name="confirmEmail"
                type="email"
                value={formData.confirmEmail}
                onChange={handleChange}
                required
                size="small"
                variant="outlined"
                autoComplete="email"
                error={Boolean(!emailsMatch)}
              />
              {!emailsMatch && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  Emails do not match
                </Typography>
              )}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              variant="contained"
              sx={{
                bgcolor: '#7c3aed',
                '&:hover': {
                  bgcolor: '#6d28d9'
                },
                '&:disabled': {
                  bgcolor: '#d1d5db',
                  color: '#9ca3af'
                }
              }}
            >
              {isSubmitting ? 'Processing...' : 'Change Email'}
            </Button>
          </Box>
        </Box>
      </form>
      </Box>
    </div>
  );
};

export default EmailChangeSection;