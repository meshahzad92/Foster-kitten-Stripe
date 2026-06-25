/**
 * File: SignUp.tsx
 * Path: src/features/auth/components
 */

// src/features/auth/components/SignUp.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import { AuthMode } from '../types';
import { on } from 'events';
import { log } from 'console';

interface SignUpProps {
  onSwitchToLogin: () => void;
  setCurrentTab: (tab: AuthMode) => void;
  onSignupSuccess?: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onSwitchToLogin, setCurrentTab, onSignupSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup, logout} = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      setIsLoading(true);

      // Sign up the user
      await signup(email, password);
      // await logout(); // Log out the user immediately after signup

      // Show detailed success message with clear instructions
      setSuccess(
        `Account created! A verification email has been sent to ${email}. ` +
        `Please check your inbox (and spam folder) and click the verification link before logging in. ` +
        `You'll be redirected to the login screen in a few seconds.`
      );

      // Clear form
      setEmail('');
      setPassword('');
      console.log(onSignupSuccess);

      // Call onSignupSuccess if provided
      // if (onSignupSuccess) {
      //   onSignupSuccess();
      // }

      // Automatically switch to login tab after a short delay
      setTimeout(() => {
        setCurrentTab('login');
        setSuccess('');
      }, 10000);

    } catch (error) {
      setError(`Failed to create account: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
      <h2 className="text-2xl font-bold mb-6">Sign Up for Foster Kitten</h2>

      {/* Step-by-Step Process */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
        <h3 className="font-semibold text-blue-800 mb-2">Get Started in 5 Simple Steps:</h3>
        <ol className="list-decimal list-inside text-gray-700 space-y-2 pl-2">
          <li>Create an account with your email and password</li>
          <li>Verify your email for security (check inbox and spam folder)</li>
          <li>Login with your account information</li>
          <li>Enter your payment information</li>
          <li>Start using Foster Kitten!</li>
        </ol>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4 mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4 mb-4">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border rounded w-full py-2 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border rounded w-full py-2 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Password must be at least 6 characters long
          </p>
        </div>
        <button
          type="submit"
          disabled={isLoading || success !== ''}
          className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded w-full disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Creating account...</span>
            </>
          ) : (
            'Sign Up'
          )}
        </button>
      </form>
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => setCurrentTab('login')}
          className="text-blue-500 hover:text-blue-600 cursor-pointer"
        >
          Already have an account? Log In
        </button>
      </div>
    </div>
  );
};

export default SignUp;