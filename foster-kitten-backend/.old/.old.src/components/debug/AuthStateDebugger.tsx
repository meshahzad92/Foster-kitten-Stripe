/**
 * File: AuthStateDebugger.tsx
 * Path: src/components/debug
 */

// src/components/debug/AuthStateDebugger.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { auth, forceSignOut } from '@/config/firebase';

interface AuthStateDebuggerProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const AuthStateDebugger: React.FC<AuthStateDebuggerProps> = ({ 
  position = 'top-right' // Changed default from 'bottom-right' to 'top-right'
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { currentUser, logout } = useAuth();
  
  // Determine if we're in development environment using multiple checks
  const isDevelopment = 
    process.env.NODE_ENV === 'development' || 
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1';
  
  // Only show in development environment
  useEffect(() => {
    setIsVisible(isDevelopment);
  }, [isDevelopment]);
  
  if (!isVisible) return null;
  
  // Determine position styles with additional bottom padding
  const positionStyles = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-20 right-4', // Added more bottom padding
    'bottom-left': 'bottom-20 left-4'    // Added more bottom padding
  }[position];
  
  const handleForceLogout = async () => {
    try {
      setIsLoading(true);
      setMessage("Logging out and clearing auth state...");
      
      // Step 1: Use the standard logout function from AuthContext
      try {
        await logout();
        console.log("Standard logout completed");
      } catch (error) {
        console.error("Error during standard logout:", error);
        // Continue with force logout even if standard logout fails
      }
      
      // Step 2: Use Firebase's signOut directly as a backup
      try {
        await auth.signOut();
        console.log("Firebase direct signOut completed");
      } catch (error) {
        console.error("Error during direct signOut:", error);
      }
      
      // Step 3: Clear any IndexedDB, localStorage auth data
      try {
        // Clear IndexedDB data
        const dbName = 'firebaseLocalStorageDb';
        const request = window.indexedDB.open(dbName);
        request.onsuccess = (event) => {
          const db = request.result;
          if (db) {
            // Delete the entire database
            window.indexedDB.deleteDatabase(dbName);
            console.log("IndexedDB cleared");
          }
        };
      } catch (error) {
        console.error("Error clearing IndexedDB:", error);
      }
      
      // Step 4: Clear localStorage and sessionStorage
      try {
        // Get Firebase auth items by checking all localStorage items
        Object.keys(localStorage).forEach(key => {
          if (key.includes('firebase:authUser')) {
            localStorage.removeItem(key);
          }
        });
        
        Object.keys(sessionStorage).forEach(key => {
          if (key.includes('firebase:authUser')) {
            sessionStorage.removeItem(key);
          }
        });
        
        console.log("localStorage and sessionStorage cleared");
      } catch (error) {
        console.error("Error clearing storage:", error);
      }
      
      setMessage("Auth state cleared successfully. Reloading page in 2 seconds...");
      
      // Step 5: After a small delay, force page reload to ensure clean state
      setTimeout(() => {
        window.location.href = '/'; // Navigate to home page with a full page reload
      }, 2000);
    } catch (error) {
      console.error('Error during force logout:', error);
      setMessage(`Error during logout: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsLoading(false);
    }
  };
  
  const handleClearLocalStorage = () => {
    try {
      setIsLoading(true);
      localStorage.clear();
      sessionStorage.clear();
      setMessage('Local storage cleared. Some state may persist in IndexedDB.');
      setTimeout(() => setMessage(null), 3000);
      setIsLoading(false);
    } catch (error) {
      console.error('Error clearing local storage:', error);
      setMessage(`Error clearing local storage: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsLoading(false);
    }
  };
  
  return (
    <div className={`fixed ${positionStyles} z-50`}>
      <div className="bg-gray-800 text-white rounded-lg shadow-lg overflow-hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-4 py-2 flex items-center justify-between hover:bg-gray-700"
        >
          <span className="font-medium">Auth Debugger</span>
          <svg
            className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        
        {isExpanded && (
          <div className="p-4 border-t border-gray-700">
            <div className="mb-4">
              <p className="text-sm text-gray-300 mb-1">Auth State:</p>
              <div className="bg-gray-900 p-2 rounded text-xs">
                {currentUser ? (
                  <div>
                    <div className="text-green-400 mb-1">✓ Logged In</div>
                    <div><span className="text-gray-400">UID:</span> {currentUser.uid}</div>
                    <div><span className="text-gray-400">Email:</span> {currentUser.email}</div>
                    <div>
                      <span className="text-gray-400">Verified:</span> 
                      {currentUser.emailVerified ? 
                        <span className="text-green-400">Yes</span> : 
                        <span className="text-red-400">No</span>
                      }
                    </div>
                  </div>
                ) : (
                  <div className="text-red-400">✗ Not Logged In</div>
                )}
              </div>
            </div>
            
            {message && (
              <div className="mb-4 p-2 bg-blue-800 bg-opacity-50 rounded text-xs">
                {message}
              </div>
            )}
            
            <div className="flex flex-col space-y-2">
              <button
                onClick={handleForceLogout}
                disabled={isLoading}
                className="bg-red-600 hover:bg-red-700 text-white text-sm py-1 px-3 rounded disabled:opacity-50 flex justify-center items-center"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Processing...</span>
                  </>
                ) : (
                  'Force Logout & Clear All'
                )}
              </button>
              
              <button
                onClick={handleClearLocalStorage}
                disabled={isLoading}
                className="bg-yellow-600 hover:bg-yellow-700 text-white text-sm py-1 px-3 rounded disabled:opacity-50"
              >
                Clear Local Storage
              </button>
              
              <button
                onClick={() => window.location.reload()}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm py-1 px-3 rounded disabled:opacity-50"
              >
                Reload Page
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthStateDebugger;