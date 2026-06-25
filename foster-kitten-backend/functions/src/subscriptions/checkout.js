// functions/src/subscriptions/checkout.js

// import Stripe from 'stripe';

/* eslint-disable no-undef */
const Stripe = require('stripe');
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({
  origin: true,
  credentials: true
});

// Create checkout session for subscription with enhanced logging and error handling
exports.createCheckoutSession = functions.https.onCall(async (data, context) => {
  console.log("createCheckoutSession called with data:", JSON.stringify(data));
  console.log("Auth context:", context.auth ? `User ID: ${context.auth.uid}` : "No auth");
  
  // Check authentication
  if (!context.auth) {
    console.error("Authentication required but user not logged in");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  try {
    // Lazy-load Stripe only when function is invoked
    // const stripe = require('stripe')('pk_test_51QxejTJtxnu3EVtUvTB8O9ICWnwCO5ywrbXZazWQBDxm14TaDEDD9nUm2FKoiWa5ebRvzFmBZ39ANkeCijFWzyNa00WLxUZobd');
    // const stripeSecret = functions.config().stripe?.secret;
    // if (!stripeSecret) {
    //   console.error("Stripe secret not configured");
    //   throw new functions.https.HttpsError('failed-precondition', 'Stripe not configured');
    // }
    
    // const stripe = Stripe(stripeSecret);
    const stripe = new Stripe('pk_test_51QxejTJtxnu3EVtUvTB8O9ICWnwCO5ywrbXZazWQBDxm14TaDEDD9nUm2FKoiWa5ebRvzFmBZ39ANkeCijFWzyNa00WLxUZobd');
    const planId = data.planId;
    const successUrl = data.successUrl;
    const cancelUrl = data.cancelUrl;
    const userId = context.auth.uid;
    
    console.log(`Creating checkout session for: Plan ${planId}, User ${userId}`);
    console.log(`Success URL: ${successUrl}, Cancel URL: ${cancelUrl}`);
    
    // Verify the user exists in Firestore
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      console.error(`User ${userId} not found in Firestore`);
      throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    console.log(`User data found: ${JSON.stringify(userData || {})}`);
    
    let customerId;
    
    if (!userData || !userData.stripeCustomerId) {
      // If user doesn't have a customer ID yet, create one
      console.log(`Creating new Stripe customer for user ${userId} with email ${context.auth.token.email}`);
      
      try {
        const customer = await stripe.customers.create({
          email: context.auth.token.email
        });
        
        customerId = customer.id;
        console.log(`Stripe customer created: ${customerId}`);
        
        // Update user with customer ID
        await admin.firestore().collection('users').doc(userId).set({
          stripeCustomerId: customerId
        }, { merge: true });
        
        console.log(`User ${userId} updated with Stripe customer ID`);
      } catch (stripeError) {
        console.error(`Error creating Stripe customer: ${stripeError}`);
        throw new functions.https.HttpsError('internal', `Stripe customer creation failed: ${stripeError.message}`);
      }
    } else {
      console.log(`Using existing Stripe customer: ${userData.stripeCustomerId}`);
      customerId = userData.stripeCustomerId;
    }
    
    // Create checkout session
    console.log("Creating Stripe checkout session");
    const sessionConfig = {
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price: planId,
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl
    };
    
    try {
      console.log(`Stripe checkout config: ${JSON.stringify(sessionConfig)}`);
      const session = await stripe.checkout.sessions.create(sessionConfig);
      console.log(`Checkout session created: ${session.id}`);
      return { sessionId: session.id };
    } catch (stripeError) {
      console.error(`Error creating checkout session: ${stripeError}`);
      throw new functions.https.HttpsError('internal', `Checkout session creation failed: ${stripeError.message}`);
    }
  } catch (error) {
    console.error(`General error in createCheckoutSession: ${error}`);
    
    // Determine the appropriate error code
    let code = 'internal';
    if (error.code === 'not-found') code = 'not-found';
    if (error.code === 'unauthenticated') code = 'unauthenticated';
    if (error.code === 'permission-denied') code = 'permission-denied';
    if (error.code === 'failed-precondition') code = 'failed-precondition';
    
    throw new functions.https.HttpsError(code, `Failed to create checkout session: ${error.message}`);
  }
});

// HTTP version of createCheckoutSession with CORS support
exports.createCheckoutSessionHttp = functions.https.onRequest((req, res) => {
  // Enable CORS using the cors middleware
  cors(req, res, async () => {
    try {
      console.log("createCheckoutSessionHttp function called");
      
      // Only allow POST requests
      if (req.method !== 'POST') {
        console.log("Method not allowed:", req.method);
        res.status(405).json({error: 'Method not allowed'});
        return;
      }
      
      console.log("HTTP request headers:", JSON.stringify(req.headers));
      console.log("HTTP request body:", JSON.stringify(req.body));
      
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
      
      // Extract parameters from request body
      const { planId, successUrl, cancelUrl } = req.body;
      
      if (!planId) {
        console.error("Missing planId parameter");
        res.status(400).json({error: 'Missing planId parameter'});
        return;
      }
      
      const userId = decodedToken.uid;
      
      // Determine if this is a development/test request
      const isDevelopment = req.headers.origin && (
        req.headers.origin.includes('localhost') || 
        req.headers.origin.includes('127.0.0.1')
      );
      
      console.log(`Request environment: ${isDevelopment ? 'DEVELOPMENT/TEST' : 'PRODUCTION/LIVE'}`);
      
      // Get the appropriate Stripe key based on environment
      const stripeSecret = isDevelopment
        ? functions.config().stripe?.test_secret  // Use test key for development
        : functions.config().stripe?.secret;      // Use live key for production
      
      console.log(`Using Stripe secret key type: ${isDevelopment ? 'TEST' : 'LIVE'}`);
      
      if (!stripeSecret) {
        console.error("Stripe secret not configured for this environment");
        res.status(500).json({error: 'Stripe not configured'});
        return;
      }
      
      // Lazy-load Stripe with the appropriate key
      const Stripe = require('stripe');
      const stripe = Stripe(stripeSecret);
      
      // Check if user exists and has a Stripe customer ID
      const userDoc = await admin.firestore().collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        res.status(404).json({error: 'User not found'});
        return;
      }
      
      const userData = userDoc.data();
      
      // Use different customer ID fields based on environment
      const customerIdField = isDevelopment ? 'stripeTestCustomerId' : 'stripeCustomerId';
      let customerId = userData?.[customerIdField];
      
      if (!customerId) {
        // Create a new Stripe customer if not exists
        console.log(`Creating new ${isDevelopment ? 'test' : 'live'} Stripe customer for user ${userId}`);
        const customer = await stripe.customers.create({
          email: decodedToken.email
        });
        
        customerId = customer.id;
        
        // Update the user document with appropriate customer ID
        const updateData = {};
        updateData[customerIdField] = customerId;
        
        await admin.firestore().collection('users').doc(userId).set(
          updateData,
          { merge: true }
        );
        
        console.log(`Updated user ${userId} with ${isDevelopment ? 'test' : 'live'} Stripe customer ID: ${customerId}`);
      } else {
        console.log(`Using existing ${isDevelopment ? 'test' : 'live'} Stripe customer: ${customerId}`);
      }
      
      // Create the checkout session
      console.log(`Creating ${isDevelopment ? 'test' : 'live'} checkout session with plan ${planId}`);
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [{
          price: planId,
          quantity: 1
        }],
        mode: 'subscription',
        success_url: `${successUrl || 'https://fosterkitten.app/subscription/success'}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: cancelUrl || 'https://fosterkitten.app/subscription'
      });
      
      console.log(`Checkout session created: ${session.id}`);
      
      // Return the session ID and mode
      res.json({ 
        sessionId: session.id,
        mode: isDevelopment ? 'test' : 'live'
      });
    } catch (error) {
      console.error(`Error in HTTP handler: ${error}`);
      res.status(500).json({error: error.message || 'Internal server error'});
    }
  });
});