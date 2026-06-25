/**
 * File: ProtectedRoute.tsx
 * Path: src/components/common
 */

// src/components/common/ProtectedRoute.tsx

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!currentUser) {
    return <Navigate 
      to="/" 
      state={{ 
        from: location,
        logout: true 
      }} 
      replace 
    />;
  }

  // Pass through any props that were given to the protected component
  return children;
};

export default ProtectedRoute;