/**
 * File: PasswordChangeSection.tsx
 * Path: src/features/account/components
 */

// src/features/account/components/PasswordChangeSection.tsx
import React from 'react';
import { Button, TextField, Alert, Typography, Divider, Box } from '@mui/material';

export interface PasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface PasswordChangeSectionProps {
  passwordData: PasswordData;
  setPasswordData: React.Dispatch<React.SetStateAction<PasswordData>>;
  passwordError: string;
  passwordSuccess: string;
  onPasswordChange: (data: PasswordData) => Promise<void>;
}

const PasswordChangeSection: React.FC<PasswordChangeSectionProps> = ({
  passwordData,
  setPasswordData,
  passwordError,
  passwordSuccess,
  onPasswordChange
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onPasswordChange(passwordData);
  };

  const isPasswordsMatching = 
    passwordData.newPassword && 
    passwordData.confirmPassword && 
    passwordData.newPassword === passwordData.confirmPassword;

  const isFormValid = 
    passwordData.currentPassword && 
    passwordData.newPassword && 
    passwordData.confirmPassword && 
    isPasswordsMatching;

  return (
    <div>
      <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
        Change Password
      </Typography>
      <Divider sx={{ mb: 3 }} />
      
      <Box sx={{ mt: 3 }}>
      
      {passwordError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {passwordError}
        </Alert>
      )}
      
      {passwordSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {passwordSuccess}
        </Alert>
      )}
      
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'center' }}>
            <Typography component="label" htmlFor="current-password" sx={{ fontWeight: 500 }}>
              Current Password
            </Typography>
            <TextField
              id="current-password"
              name="currentPassword"
              type="password"
              value={passwordData.currentPassword || ''}
              onChange={handleChange}
              required
              size="small"
              variant="outlined"
              autoComplete="current-password"
            />
          </Box>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'center' }}>
            <Typography component="label" htmlFor="new-password" sx={{ fontWeight: 500 }}>
              New Password
            </Typography>
            <TextField
              id="new-password"
              name="newPassword"
              type="password"
              value={passwordData.newPassword || ''}
              onChange={handleChange}
              required
              size="small"
              variant="outlined"
              autoComplete="new-password"
            />
          </Box>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'center' }}>
            <Typography component="label" htmlFor="confirm-password" sx={{ fontWeight: 500 }}>
              Confirm New Password
            </Typography>
            <Box>
              <TextField
                id="confirm-password"
                name="confirmPassword"
                type="password"
                value={passwordData.confirmPassword || ''}
                onChange={handleChange}
                required
                size="small"
                variant="outlined"
                autoComplete="new-password"
                error={
                  Boolean(passwordData.newPassword && 
                  passwordData.confirmPassword && 
                  passwordData.newPassword !== passwordData.confirmPassword)
                }
              />
              {passwordData.newPassword && 
               passwordData.confirmPassword && 
               passwordData.newPassword !== passwordData.confirmPassword && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  Passwords do not match
                </Typography>
              )}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button
              type="submit"
              disabled={!isFormValid}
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
              Change Password
            </Button>
          </Box>
        </Box>
      </form>
      </Box>
    </div>
  );
};

export default PasswordChangeSection;