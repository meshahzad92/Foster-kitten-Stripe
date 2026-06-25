/**
 * File: PasswordChangeSection.tsx
 * Path: src/features/account/components
 */

// src/features/account/components/PasswordChangeSection.tsx
import React from 'react';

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
    <div className="border-t pt-6">
      <h3 className="text-lg font-medium mb-4">Change Password</h3>
      
      {passwordError && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded">
          {passwordError}
        </div>
      )}
      
      {passwordSuccess && (
        <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded">
          {passwordSuccess}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="font-medium" htmlFor="current-password">
              Current Password
            </label>
            <input
              id="current-password"
              name="currentPassword"
              type="password"
              value={passwordData.currentPassword || ''}
              onChange={handleChange}
              required
              className="border rounded p-2"
              autoComplete="current-password"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="font-medium" htmlFor="new-password">
              New Password
            </label>
            <input
              id="new-password"
              name="newPassword"
              type="password"
              value={passwordData.newPassword || ''}
              onChange={handleChange}
              required
              className="border rounded p-2"
              autoComplete="new-password"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="font-medium" htmlFor="confirm-password">
              Confirm New Password
            </label>
            <div>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                value={passwordData.confirmPassword || ''}
                onChange={handleChange}
                required
                className={`border rounded p-2 w-full ${
                  passwordData.newPassword && 
                  passwordData.confirmPassword && 
                  passwordData.newPassword !== passwordData.confirmPassword 
                    ? 'border-red-500' 
                    : ''
                }`}
                autoComplete="new-password"
              />
              {passwordData.newPassword && 
               passwordData.confirmPassword && 
               passwordData.newPassword !== passwordData.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">
                  Passwords do not match
                </p>
              )}
            </div>
          </div>
          
          <div className="md:col-span-2 mt-4 flex justify-end">
            <button
              type="submit"
              disabled={!isFormValid}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Change Password
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PasswordChangeSection;