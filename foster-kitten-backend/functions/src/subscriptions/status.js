// functions/src/subscriptions/status.js

/* eslint-disable no-undef */


const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({
  origin: true,
  credentials: true
});

/**
 * HTTP endpoint to check a user's subscription status
 * This allows the client to verify if a user has an active subscription
 */
exports.getSubscriptionStatus = functions.https.onRequest((req, res) => {
  // Enable CORS using the cors middleware
  cors(req, res, async () => {
    try {
      console.log("getSubscriptionStatus function called");
      
      // Only allow GET requests
      if (req.method !== 'GET') {
        console.log("Method not allowed:", req.method);
        res.status(405).json({error: 'Method not allowed'});
        return;
      }
      
      console.log("HTTP request headers:", JSON.stringify(req.headers));
      
      // Check for authorization header
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.error("No valid authorization header");
        res.status(401).json({error: 'Unauthorized - Missing or invalid token'});
        return;
      }
      
      // Verify the Firebase token
      const idToken = authHeader.split('Bearer ')[1];
      let decodedToken;
      
      try {
        decodedToken = await admin.auth().verifyIdToken(idToken);
        console.log(`Token verified for user: ${decodedToken.uid}`);
      } catch (tokenError) {
        console.error(`Token verification failed: ${tokenError}`);
        res.status(401).json({error: 'Unauthorized - Invalid token'});
        return;
      }
      
      const userId = decodedToken.uid;
      
      // Determine if this is a development/test request
      const isDevelopment = req.headers.origin && (
        req.headers.origin.includes('localhost') || 
        req.headers.origin.includes('127.0.0.1')
      );
      
      console.log(`Request environment: ${isDevelopment ? 'DEVELOPMENT/TEST' : 'PRODUCTION/LIVE'}`);
      
      // Get the user document from Firestore
      const userDoc = await admin.firestore().collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        console.error(`User ${userId} not found`);
        res.status(404).json({error: 'User not found'});
        return;
      }
      
      const userData = userDoc.data();
      
      // Check if user is an admin - admins have full access
      const isAdmin = 
        userData.isAdmin === true || 
        userData.role === 'admin' || 
        decodedToken.email === 'danielodysseuswenger@gmail.com';
      
      if (isAdmin) {
        console.log(`User ${userId} is an admin, granting full access`);
        return res.status(200).json({
          status: 'active',
          isAdmin: true,
          email: decodedToken.email,
          emailVerified: decodedToken.email_verified,
          role: userData.role || 'admin',
          message: 'Admin access granted'
        });
      }
      
      // Check if user has a subscription
      if (!userData.subscription) {
        console.log(`User ${userId} has no subscription`);
        return res.status(200).json({
          status: 'inactive',
          isAdmin: false,
          email: decodedToken.email,
          emailVerified: decodedToken.email_verified,
          message: 'No subscription found'
        });
      }
      
      // Use different environment fields based on the request context
      const environment = userData.subscription.environment || 'live';
      const environmentMatch = isDevelopment ? environment === 'test' : environment === 'live';
      
      console.log(`Subscription environment: ${environment}, Environment match: ${environmentMatch}`);
      
      // Get subscription data
      const subscription = userData.subscription;
      
      // Format current period end date if it exists
      let currentPeriodEnd = null;
      if (subscription.currentPeriodEnd) {
        try {
          // Handle Firestore Timestamp objects
          currentPeriodEnd = subscription.currentPeriodEnd.toDate 
            ? subscription.currentPeriodEnd.toDate().toISOString() 
            : new Date(subscription.currentPeriodEnd).toISOString();
        } catch (error) {
          console.error(`Error formatting period end date: ${error}`);
        }
      }
      
      // Return the subscription status
      res.status(200).json({
        status: subscription.status,
        planId: subscription.planId,
        isAdmin: false,
        email: decodedToken.email,
        emailVerified: decodedToken.email_verified,
        environment: subscription.environment,
        currentPeriodEnd: currentPeriodEnd,
        subscriptionId: subscription.subscriptionId,
        active: subscription.status === 'active' && environmentMatch,
        message: `Subscription status: ${subscription.status}`
      });
      
    } catch (error) {
      console.error(`Error in subscription status check: ${error}`);
      res.status(500).json({error: error.message || 'Internal server error'});
    }
  });
});

/**
 * HTTP endpoint for client-side health check
 * Doesn't require authentication, useful for testing the API availability
 */
exports.checkSubscriptionAPI = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    res.status(200).json({
      status: 'ok',
      message: 'Subscription API is online',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  });
});