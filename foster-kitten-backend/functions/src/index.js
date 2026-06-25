// functions/src/index.js



/* eslint-disable no-undef */
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({
  origin: true, // Allow requests from authorized domains
  credentials: true // Allow credentials
});

// Initialize Firebase Admin SDK
admin.initializeApp();

// Import function modules
const authFunctions = require('./auth');
const subscriptionFunctions = require('./subscriptions');
const userFunctions = require('./user');
const quotaFunctions = require('./quota');
const combinedFunctions = require('./user/combined');

// Simple test function with Stripe inside
const helloWorld = functions.https.onRequest((request, response) => {
  cors(request, response, async () => {
    try {
      // Lazy-load Stripe only when function is invoked
      const Stripe = require('stripe');
      Stripe(functions.config().stripe?.secret || '');
      
      response.send("Hello from Firebase with Stripe loaded!");
    } catch (error) {
      console.error('Error:', error);
      response.status(500).send("Error loading Stripe");
    }
  });
});

// API Health check endpoint - doesn't require authentication
const apiStatus = functions.https.onRequest((request, response) => {
  cors(request, response, async () => {
    response.json({
      status: 'online',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  });
});

// Export all functions
exports.helloWorld = helloWorld;
exports.apiStatus = apiStatus;

// Export functions from modules
Object.assign(exports, authFunctions);
Object.assign(exports, subscriptionFunctions);
Object.assign(exports, userFunctions);
Object.assign(exports, quotaFunctions);
Object.assign(exports, combinedFunctions);