/**
 * File: ForgotPassword.tsx
 * Path: src/features/auth/components
 */

// src/features/auth/components/ForgotPassword.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '@/constants/routes';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  // Use auth context directly to avoid TypeScript issues
  const resetPasswordFn = auth.resetPassword || ((email: string) => {
    return Promise.reject(new Error("Reset password function not available"));
  });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setMessage('');
      setIsLoading(true);
      
      await resetPasswordFn(email);
      setMessage('Password reset instructions have been sent to your email! Please check your inbox and follow the instructions to reset your password.');
      setEmail(''); // Clear the form
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred while attempting to reset your password. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4 max-w-md mx-auto mt-16">
      <h2 className="text-2xl font-bold mb-6 text-center">Reset Your Password</h2>
      <p className="text-gray-600 mb-6">
        Enter your email address and we'll send you instructions to reset your password.
      </p>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4 mb-4">
          {error}
        </div>
      )}
      
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4 mb-4">
          {message}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border rounded w-full py-2 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-500"
            required
          />
        </div>
        
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={isLoading}
            className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full disabled:opacity-50"
          >
            {isLoading ? 'Sending...' : 'Reset Password'}
          </button>
        </div>
      </form>
      
      <div className="mt-4 text-center">
        <button 
          type="button"
          onClick={() => navigate(ROUTES.AUTH)}
          className="text-pink-500 hover:text-pink-600 text-sm"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
};

export default ForgotPassword;