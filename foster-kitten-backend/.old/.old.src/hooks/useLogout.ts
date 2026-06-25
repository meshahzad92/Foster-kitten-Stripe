/**
 * File: useLogout.ts
 * Path: src/hooks
 */

import { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '@/config/firebase';

export const useLogout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleLogout = useCallback(async () => {
    try {
      // First clear the auth state
      await signOut(auth);
      
      // Force a clean navigation to root
      // Using state to indicate this is a logout action
      navigate('/', { 
        replace: true,
        state: { 
          from: location,
          logout: true 
        }
      });
    } catch (error) {
      console.error('Logout error:', error);
      // Ensure navigation even on error
      navigate('/', { 
        replace: true,
        state: { 
          from: location,
          logout: true 
        }
      });
    }
  }, [navigate, location]);

  return handleLogout;
};

export default useLogout;