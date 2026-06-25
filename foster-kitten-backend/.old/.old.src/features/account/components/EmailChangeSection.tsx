/**
 * File: EmailChangeSection.tsx
 * Path: src/features/account/components
 */

// src/features/account/components/EmailChangeSection.tsx

import React, { useState } from 'react';
import { EmailChangeData } from '../hooks/useAccountManagement';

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
    <div className="border-t pt-6">
      <h3 className="text-lg font-medium mb-4">Change Email Address</h3>
      
      {emailError && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded">
          {emailError}
        </div>
      )}
      
      {emailSuccess && (
        <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded">
          {emailSuccess}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="font-medium" htmlFor="current-email">
              Current Email
            </label>
            <input
              id="current-email"
              type="email"
              value={currentEmail}
              className="border rounded p-2 bg-gray-50 text-gray-500"
              disabled
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="font-medium" htmlFor="current-password">
              Current Password
            </label>
            <input
              id="current-password"
              name="currentPassword"
              type="password"
              value={formData.currentPassword}
              onChange={handleChange}
              required
              className="border rounded p-2"
              autoComplete="current-password"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="font-medium" htmlFor="new-email">
              New Email
            </label>
            <input
              id="new-email"
              name="newEmail"
              type="email"
              value={formData.newEmail}
              onChange={handleChange}
              required
              className="border rounded p-2"
              autoComplete="email"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="font-medium" htmlFor="confirm-email">
              Confirm New Email
            </label>
            <div>
              <input
                id="confirm-email"
                name="confirmEmail"
                type="email"
                value={formData.confirmEmail}
                onChange={handleChange}
                required
                className={`border rounded p-2 w-full ${
                  !emailsMatch ? 'border-red-500' : ''
                }`}
                autoComplete="email"
              />
              {!emailsMatch && (
                <p className="text-red-500 text-sm mt-1">
                  Emails do not match
                </p>
              )}
            </div>
          </div>
          
          <div className="md:col-span-2 mt-4 flex justify-end">
            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Processing...' : 'Change Email'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EmailChangeSection;