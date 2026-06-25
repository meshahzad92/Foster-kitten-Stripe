// functions/src/subscriptions/management.js

/* eslint-disable no-undef */



const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({
  origin: true,
  credentials: true
});

// Create a Stripe Customer Portal session for managing subscriptions
exports.createCustomerPortal = functions.https.onCall(async (data, context) => {
  console.log("createCustomerPortal called with data:", JSON.stringify(data));
  
  // Check authentication
  if (!context.auth) {
    console.error("Authentication required but user not logged in");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  try {
    // Lazy-load Stripe only when function is invoked
    const Stripe = require('stripe');
    const stripe = Stripe(functions.config().stripe?.secret || '');

    const returnUrl = data.returnUrl || 'https://fosterkitten.app/account';
    const userId = context.auth.uid;
    
    console.log(`Creating customer portal for user ${userId} with return URL ${returnUrl}`);
    
    // Get user data
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      console.error(`User ${userId} not found`);
      throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    
    if (!userData || !userData.stripeCustomerId) {
      console.error(`User ${userId} has no Stripe customer ID`);
      throw new functions.https.HttpsError('failed-precondition', 'User has no Stripe customer ID');
    }
    
    // Create customer portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: userData.stripeCustomerId,
      return_url: returnUrl
    });
    
    console.log(`Customer portal session created: ${session.url}`);
    return { url: session.url };
  } catch (error) {
    console.error(`Error creating customer portal: ${error}`);
    throw new functions.https.HttpsError(
      error.code === 'not-found' ? 'not-found' : 'internal',
      `Failed to create customer portal: ${error.message}`
    );
  }
});

// HTTP version of the customer portal function with CORS support
exports.createCustomerPortalHttp = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      // Only allow POST requests
      if (req.method !== 'POST') {
        res.status(405).json({error: 'Method not allowed'});
        return;
      }
      
      // Check for authorization header
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({error: 'Unauthorized - Missing or invalid token'});
        return;
      }
      
      // Verify the Firebase token
      const idToken = authHeader.split('Bearer ')[1];
      let decodedToken;
      
      try {
        decodedToken = await admin.auth().verifyIdToken(idToken);
      } catch (tokenError) {
        res.status(401).json({error: 'Unauthorized - Invalid token'});
        return;
      }
      
      const userId = decodedToken.uid;
      const returnUrl = req.body.returnUrl || 'https://fosterkitten.app/account';
      
      // Lazy-load Stripe
      const Stripe = require('stripe');
      const stripe = Stripe(functions.config().stripe?.secret || '');
      
      // Get user data
      const userDoc = await admin.firestore().collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        res.status(404).json({error: 'User not found'});
        return;
      }
      
      const userData = userDoc.data();
      
      if (!userData || !userData.stripeCustomerId) {
        res.status(400).json({error: 'User has no Stripe customer ID'});
        return;
      }
      
      // Create customer portal session
      const session = await stripe.billingPortal.sessions.create({
        customer: userData.stripeCustomerId,
        return_url: returnUrl
      });
      
      // Return the portal URL
      res.json({ url: session.url });
    } catch (error) {
      res.status(500).json({error: error.message || 'Internal server error'});
    }
  });
});

// Manual function to create a Stripe customer from an existing user
exports.createStripeCustomerManually = functions.https.onCall(async (data, context) => {
  console.log("createStripeCustomerManually called with data:", JSON.stringify(data));
  
  // Check authentication
  if (!context.auth) {
    console.error("Authentication required but user not logged in");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }
  
  // Check admin permission
  if (data.userId && (!context.auth.token.admin && context.auth.uid !== data.userId)) {
    console.error(`Permission denied: User ${context.auth.uid} is not admin and attempting to create customer for ${data.userId}`);
    throw new functions.https.HttpsError('permission-denied', 'Only admins can create customers for other users');
  }
  
  try {
    // Lazy-load Stripe only when function is invoked
    const Stripe = require('stripe');
    const stripe = Stripe(functions.config().stripe?.secret || '');
    
    const userId = data.userId || context.auth.uid;
    console.log(`Creating Stripe customer for user ${userId}`);
    
    // Get user data
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      console.error(`User ${userId} not found`);
      throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    
    if (userData.stripeCustomerId) {
      console.log(`User ${userId} already has Stripe customer ID ${userData.stripeCustomerId}`);
      return { 
        customerId: userData.stripeCustomerId, 
        message: 'User already has a Stripe customer ID' 
      };
    }
    
    if (!userData.email) {
      console.error(`User ${userId} has no email address`);
      throw new functions.https.HttpsError('failed-precondition', 'User has no email address');
    }
    
    // Create a customer in Stripe
    console.log(`Creating Stripe customer for email ${userData.email}`);
    const customer = await stripe.customers.create({
      email: userData.email
    });
    
    console.log(`Stripe customer created: ${customer.id}`);
    
    // Store the customer ID in Firestore
    await admin.firestore().collection('users').doc(userId).update({
      stripeCustomerId: customer.id
    });
    
    console.log(`Updated user ${userId} with Stripe customer ID ${customer.id}`);
    
    return { 
      customerId: customer.id, 
      message: 'Stripe customer created successfully' 
    };
  } catch (error) {
    console.error(`Error creating Stripe customer: ${error}`);
    throw new functions.https.HttpsError(
      error.code === 'not-found' ? 'not-found' : 'internal',
      `Failed to create Stripe customer: ${error.message}`
    );
  }
});

// Cancel a user's subscription
exports.cancelSubscription = functions.https.onCall(async (data, context) => {
  console.log("cancelSubscription called");
  
  // Check authentication
  if (!context.auth) {
    console.error("Authentication required but user not logged in");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  try {
    // Lazy-load Stripe only when function is invoked
    const Stripe = require('stripe');
    const stripe = Stripe(functions.config().stripe?.secret || '');

    const userId = context.auth.uid;
    
    console.log(`Cancelling subscription for user ${userId}`);
    
    // Get user data
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      console.error(`User ${userId} not found`);
      throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    
    if (!userData || !userData.stripeCustomerId) {
      console.error(`User ${userId} has no Stripe customer ID`);
      throw new functions.https.HttpsError('failed-precondition', 'User has no Stripe customer ID');
    }

    if (!userData.subscription || !userData.subscription.status || userData.subscription.status === 'canceled') {
      console.log(`User ${userId} has no active subscription to cancel`);
      
      // Update user's subscription status to be certain
      await admin.firestore().collection('users').doc(userId).update({
        'subscription.status': 'canceled'
      });
      
      return { success: true, message: 'No active subscription found' };
    }
    
    // Find user's active subscriptions in Stripe
    const subscriptions = await stripe.subscriptions.list({
      customer: userData.stripeCustomerId,
      status: 'active'
    });
    
    if (subscriptions.data.length === 0) {
      console.log(`No active Stripe subscriptions found for user ${userId}`);
      
      // Update user's subscription status in case it was out of sync
      await admin.firestore().collection('users').doc(userId).update({
        'subscription.status': 'canceled'
      });
      
      return { success: true, message: 'No active subscription found in Stripe' };
    }
    
    // Cancel each active subscription
    for (const subscription of subscriptions.data) {
      console.log(`Cancelling Stripe subscription ${subscription.id}`);
      
      // Cancel at period end to allow user to retain access for the current billing period
      await stripe.subscriptions.update(subscription.id, {
        cancel_at_period_end: true
      });
      
      console.log(`Subscription ${subscription.id} set to cancel at period end`);
    }
    
    // Update user document with canceled status
    await admin.firestore().collection('users').doc(userId).update({
      'subscription.status': 'canceled',
      'subscription.canceledAt': admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log(`Updated user ${userId} subscription status to canceled`);
    
    return { 
      success: true, 
      message: 'Subscription canceled',
      endDate: userData.subscription.currentPeriodEnd
    };
  } catch (error) {
    console.error(`Error canceling subscription: ${error}`);
    throw new functions.https.HttpsError(
      'internal',
      `Failed to cancel subscription: ${error.message}`
    );
  }
});

// HTTP version of cancelSubscription with CORS support
exports.cancelSubscriptionHttp = functions.https.onRequest((req, res) => {
  // Enable CORS using the cors middleware
  cors(req, res, async () => {
    try {
      console.log("cancelSubscriptionHttp function called");
      
      // Only allow POST requests
      if (req.method !== 'POST') {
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
      
      // Lazy-load Stripe only when function is invoked
      const Stripe = require('stripe');
      const stripe = Stripe(functions.config().stripe?.secret || '');
      
      console.log(`Cancelling subscription for user ${userId}`);
      
      // Get user data
      const userDoc = await admin.firestore().collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        console.error(`User ${userId} not found`);
        res.status(404).json({error: 'User not found'});
        return;
      }
      
      const userData = userDoc.data();
      
      if (!userData || !userData.stripeCustomerId) {
        console.error(`User ${userId} has no Stripe customer ID`);
        res.status(400).json({error: 'User has no Stripe customer ID'});
        return;
      }

      if (!userData.subscription || !userData.subscription.status || userData.subscription.status === 'canceled') {
        console.log(`User ${userId} has no active subscription to cancel`);
        
        // Update user's subscription status to be certain
        await admin.firestore().collection('users').doc(userId).update({
          'subscription.status': 'canceled'
        });
        
        res.json({ success: true, message: 'No active subscription found' });
        return;
      }
      
      // Find user's active subscriptions in Stripe
      const subscriptions = await stripe.subscriptions.list({
        customer: userData.stripeCustomerId,
        status: 'active'
      });
      
      if (subscriptions.data.length === 0) {
        console.log(`No active Stripe subscriptions found for user ${userId}`);
        
        // Update user's subscription status in case it was out of sync
        await admin.firestore().collection('users').doc(userId).update({
          'subscription.status': 'canceled'
        });
        
        res.json({ success: true, message: 'No active subscription found in Stripe' });
        return;
      }
      
      // Cancel each active subscription
      for (const subscription of subscriptions.data) {
        console.log(`Cancelling Stripe subscription ${subscription.id}`);
        
        // Cancel at period end to allow user to retain access for the current billing period
        await stripe.subscriptions.update(subscription.id, {
          cancel_at_period_end: true
        });
        
        console.log(`Subscription ${subscription.id} set to cancel at period end`);
      }
      
      // Update user document with canceled status
      await admin.firestore().collection('users').doc(userId).update({
        'subscription.status': 'canceled',
        'subscription.canceledAt': admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log(`Updated user ${userId} subscription status to canceled`);
      
      res.json({ 
        success: true, 
        message: 'Subscription canceled',
        endDate: userData.subscription.currentPeriodEnd
      });
    } catch (error) {
      console.error(`Error in HTTP handler: ${error}`);
      res.status(500).json({error: error.message || 'Internal server error'});
    }
  });
});

/**
 * Manually create a subscription record for a user
 * This is useful for testing or fixing subscription issues
 */
exports.manuallyCreateSubscription = functions.https.onCall(async (data, context) => {
  console.log("manuallyCreateSubscription called with data:", JSON.stringify(data));
  
  // Check for admin permissions
  if (!context.auth) {
    console.error("Authentication required");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  // Check if caller is admin or the user themselves
  const isAdmin = await checkIfUserIsAdmin(context.auth.uid);
  const targetUserId = data.userId || context.auth.uid;
  
  if (targetUserId !== context.auth.uid && !isAdmin) {
    console.error(`Permission denied: User ${context.auth.uid} is not admin and attempting to create subscription for ${targetUserId}`);
    throw new functions.https.HttpsError('permission-denied', 'Only admins can create subscriptions for other users');
  }

  try {
    // Get parameters
    const planId = data.planId || 'price_your_basic_price_id'; // Default to basic plan
    const environment = data.environment || (data.isTest ? 'test' : 'live');
    const status = data.status || 'active';
    
    // Calculate expiration date
    const now = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1); // Default to one month from now
    
    const currentPeriodEnd = data.currentPeriodEnd ? new Date(data.currentPeriodEnd) : endDate;
    
    // Get user data
    const userDoc = await admin.firestore().collection('users').doc(targetUserId).get();
    
    if (!userDoc.exists) {
      console.error(`User ${targetUserId} not found`);
      throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    console.log(`Creating manual subscription for user ${targetUserId} with email ${userData.email}`);
    
    // Create a fake customer ID if needed
    const customerIdField = environment === 'test' ? 'stripeTestCustomerId' : 'stripeCustomerId';
    const customerId = userData[customerIdField] || `cus_manual_${Date.now()}`;
    
    // Create subscription data
    const subscriptionData = {
      status: status,
      planId: planId,
      subscriptionId: `sub_manual_${Date.now()}`,
      environment: environment,
      currentPeriodEnd: admin.firestore.Timestamp.fromDate(currentPeriodEnd),
      manuallyCreated: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      createdBy: context.auth.uid
    };
    
    // Update user with subscription data and customer ID
    const updateData = {
      subscription: subscriptionData
    };
    
    // Only set customer ID if it doesn't exist
    if (!userData[customerIdField]) {
      updateData[customerIdField] = customerId;
    }
    
    await admin.firestore().collection('users').doc(targetUserId).update(updateData);
    
    console.log(`Manual subscription created for user ${targetUserId}`);
    
    return {
      success: true,
      message: 'Subscription created successfully',
      subscription: subscriptionData
    };
  } catch (error) {
    console.error(`Error creating manual subscription: ${error}`);
    throw new functions.https.HttpsError(
      error.code === 'not-found' ? 'not-found' : 'internal',
      `Failed to create subscription: ${error.message}`
    );
  }
});

/**
 * Check if a user is an admin
 */
async function checkIfUserIsAdmin(userId) {
  try {
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return false;
    }
    
    const userData = userDoc.data();
    return userData.isAdmin === true || userData.role === 'admin';
  } catch (error) {
    console.error(`Error checking admin status: ${error}`);
    return false;
  }
}