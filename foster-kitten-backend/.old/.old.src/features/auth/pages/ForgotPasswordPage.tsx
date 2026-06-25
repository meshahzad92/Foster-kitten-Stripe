/**
 * File: ForgotPasswordPage.tsx
 * Path: src/features/auth/pages
 */

// src/features/auth/pages/ForgotPasswordPage.tsx
import React from 'react';
import ForgotPassword from '../components/ForgotPassword';

const ForgotPasswordPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <img
          className="mx-auto h-16 w-auto"
          src="/logo.png" // Replace with your app logo
          alt="Foster Kitten App"
        />
      </div>
      
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <ForgotPassword />
      </div>
    </div>
  );
};

export default ForgotPasswordPage;