/**
 * File: EmailVerificationBanner.tsx
 * Path: src/components/common/notifications
 */

// src/components/common/notifications/EmailVerificationBanner.tsx
import React, { useState } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';

interface EmailVerificationBannerProps {
  className?: string;
}

const EmailVerificationBanner: React.FC<EmailVerificationBannerProps> = ({ className = '' }) => {
  const { currentUser, sendVerificationEmail } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [error, setError] = useState('');

  // If user is verified or not logged in, don't show the banner
  if (!currentUser || currentUser.emailVerified) {
    return null;
  }

  const handleResendVerification = async () => {
    try {
      setIsLoading(true);
      setError('');
      const sent = await sendVerificationEmail();
      if (sent) {
        setVerificationSent(true);
      } else {
        setError('Unable to send verification email. Please try again later.');
      }
    } catch (err) {
      setError('Failed to send verification email. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`px-4 py-3 bg-yellow-50 border-b border-yellow-200 ${className}`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between">
        <div className="text-yellow-800 text-sm font-medium mb-2 sm:mb-0">
          <span>Your email is not verified. Some features may be limited.</span>
          {error && <p className="text-red-600 mt-1">{error}</p>}
        </div>
        <button
          onClick={handleResendVerification}
          disabled={verificationSent || isLoading}
          className={`text-sm font-medium px-3 py-1 rounded 
            ${verificationSent 
              ? 'bg-green-100 text-green-800' 
              : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading 
            ? 'Sending...' 
            : verificationSent 
              ? 'Verification email sent!' 
              : 'Resend verification email'}
        </button>
      </div>
    </div>
  );
};

export default EmailVerificationBanner;