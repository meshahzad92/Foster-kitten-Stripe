/**
 * File: main.tsx
 * Path: src
 */

// src/main.tsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
// Keep this import
import { AuthProvider } from '@/features/auth/context/AuthContext'
import './index.css'

// Register service worker for better mobile performance
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('Service Worker registered:', registration.scope);
      })
      .catch(error => {
        console.log('Service Worker registration failed:', error);
      });
  });
}

// Make sure this element exists
const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Failed to find the root element')

const root = createRoot(rootElement)

// Render the application without any initial loading state
try {
  console.log('Initializing application...')
  
  // Render the full app directly
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </React.StrictMode>
  )
} catch (error) {
  console.error('Error rendering application:', error)
  
  // If the app fails, render a basic error message
  root.render(
    <React.StrictMode>
      <div className="p-8 text-red-600">
        <h1 className="text-2xl font-bold">Error Loading Application</h1>
        <p>There was a problem loading the application.</p>
        <details className="mt-4">
          <summary>Technical Details</summary>
          <pre className="mt-2 p-4 bg-gray-100 overflow-auto text-sm">
            {error instanceof Error ? error.message : String(error)}
          </pre>
        </details>
      </div>
    </React.StrictMode>
  )
} 