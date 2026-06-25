// functions/src/subscriptions/sync.js


const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineString } = require("firebase-functions/params");
const admin = require('firebase-admin');

// Define parameters with fallback
const stripeSecretParam = defineString('stripe.secret', {
  default: 'stripe-secret-placeholder'
});

/**
 * Syncs subscription data between Stripe and Firestore
 * This function queries all customers and subscriptions from Stripe
 * and updates the corresponding user documents in Firestore
 */
exports.syncStripeSubscriptions = onRequest({
  timeoutSeconds: 540,
  memory: "1GiB"
}, async (req, res) => {
  // Check for admin authentication
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized - Missing or invalid token' });
  }
  
  try {
    // Verify the Firebase token
    const idToken = authHeader.split('Bearer ')[1];
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    // Check if the user is an admin
    const userDoc = await admin.firestore().collection('users').doc(decodedToken.uid).get();
    const userData = userDoc.data();
    
    const isAdmin = 
      userData.isAdmin === true || 
      userData.role === 'admin' || 
      decodedToken.email === 'danielodysseuswenger@gmail.com';
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Forbidden - Admin access required' });
    }
    
    // Check if this is a dry run (no actual updates, just reporting)
    const dryRun = req.query.dryRun === 'true';
    
    // Run the sync process
    const results = await syncSubscriptionsWithFirestore(dryRun);
    
    // Return the results
    return res.status(200).json(results);
  } catch (error) {
    console.error(`Error in syncStripeSubscriptions: ${error}`);
    return res.status(500).json({ 
      error: error.message || 'Internal server error',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * Scheduled version of the sync function
 * Runs automatically every day or as configured
 */
exports.scheduledSyncStripeSubscriptions = onSchedule({
  schedule: 'every 24 hours',
  timeoutSeconds: 540,
  memory: "1GiB"
}, async (event) => {
  try {
    console.log('Running scheduled subscription sync');
    const results = await syncSubscriptionsWithFirestore(false);
    console.log('Scheduled sync completed successfully:', results);
    return null;
  } catch (error) {
    console.error(`Error in scheduled sync: ${error}`);
    return null;
  }
});

/**
 * Core sync function that does the actual work
 * @param {boolean} dryRun - If true, no actual updates will be made
 * @returns {Object} Results of the sync operation
 */
async function syncSubscriptionsWithFirestore(dryRun = false) {
  console.log(`Starting Stripe-Firestore sync ${dryRun ? '(DRY RUN)' : ''}`);
  
  // Get Stripe key with multiple fallbacks
  const stripeSecret = process.env.STRIPE_SECRET || stripeSecretParam.value();
  
  if (!stripeSecret || stripeSecret === 'stripe-secret-placeholder') {
    console.warn('⚠️ Using placeholder Stripe secret - this will not connect to Stripe');
    
    // Return mock results for deployment testing
    return {
      customersProcessed: 0,
      subscriptionsFound: 0,
      usersMatched: 0,
      usersUpdated: 0,
      errors: [{message: 'No valid Stripe secret configured'}],
      missingUsers: [],
      updatedUsers: []
    };
  }
  
  // Initialize Stripe - lazy loading to save resources
  const Stripe = require('stripe');
  const stripe = Stripe(stripeSecret);
  
  // For collecting results of the operation
  const results = {
    customersProcessed: 0,
    subscriptionsFound: 0,
    usersMatched: 0,
    usersUpdated: 0,
    errors: [],
    missingUsers: [],
    updatedUsers: []
  };
  
  try {
    // Efficiently load all customers
    console.log('Loading customers from Stripe...');
    const stripeCustomers = await loadAllStripeCustomers(stripe);
    results.customersProcessed = stripeCustomers.length;
    console.log(`Loaded ${stripeCustomers.length} customers from Stripe`);
    
    // Process each customer
    for (const customer of stripeCustomers) {
      try {
        await processCustomer(customer, stripe, results, dryRun);
      } catch (error) {
        console.error(`Error processing customer ${customer.id}: ${error}`);
        results.errors.push({
          customerId: customer.id,
          email: customer.email,
          error: error.message
        });
      }
    }
    
    console.log(`Sync completed. Updated ${results.usersUpdated} users.`);
    return results;
  } catch (error) {
    console.error(`Error in sync process: ${error}`);
    results.errors.push({
      phase: 'main',
      error: error.message
    });
    return results;
  }
}

/**
 * Loads all customers from Stripe using pagination
 * @param {Object} stripe - Stripe client
 * @returns {Array} Array of Stripe customers
 */
async function loadAllStripeCustomers(stripe) {
  const customers = [];
  let hasMore = true;
  let startingAfter = null;
  
  while (hasMore) {
    const params = { 
      limit: 100,
      expand: ['data.subscriptions']
    };
    
    if (startingAfter) {
      params.starting_after = startingAfter;
    }
    
    const response = await stripe.customers.list(params);
    
    customers.push(...response.data);
    hasMore = response.has_more;
    
    if (response.data.length > 0) {
      startingAfter = response.data[response.data.length - 1].id;
    } else {
      hasMore = false;
    }
    
    console.log(`Loaded ${customers.length} customers so far...`);
  }
  
  return customers;
}

/**
 * Process a single Stripe customer
 * @param {Object} customer - Stripe customer object
 * @param {Object} stripe - Stripe client
 * @param {Object} results - Results object to update
 * @param {boolean} dryRun - If true, no updates will be made
 */
async function processCustomer(customer, stripe, results, dryRun) {
  // Skip customers without email (can't match to Firebase users)
  if (!customer.email) {
    console.log(`Customer ${customer.id} has no email, skipping`);
    return;
  }
  
  console.log(`Processing customer ${customer.id} (${customer.email})`);
  
  // Get all active subscriptions for this customer
  const subscriptions = await loadCustomerSubscriptions(customer.id, stripe);
  
  if (subscriptions.length === 0) {
    console.log(`No active subscriptions found for customer ${customer.id}`);
    return;
  }
  
  results.subscriptionsFound += subscriptions.length;
  console.log(`Found ${subscriptions.length} active subscriptions`);
  
  // Find the user in Firestore by email
  const usersSnapshot = await admin.firestore()
    .collection('users')
    .where('email', '==', customer.email)
    .get();
  
  if (usersSnapshot.empty) {
    console.log(`No Firebase user found with email ${customer.email}`);
    results.missingUsers.push({
      email: customer.email,
      customerId: customer.id,
      subscriptionCount: subscriptions.length
    });
    return;
  }
  
  results.usersMatched++;
  
  // Process each user (there might be more than one with the same email)
  for (const userDoc of usersSnapshot.docs) {
    const userId = userDoc.id;
    const userData = userDoc.data();
    console.log(`Processing Firebase user ${userId}`);
    
    // Get the most recent active subscription
    const latestSubscription = subscriptions.reduce((latest, current) => {
      if (!latest) return current;
      
      // Compare current_period_end to find the subscription that ends later
      const latestEnd = latest.current_period_end;
      const currentEnd = current.current_period_end;
      
      return currentEnd > latestEnd ? current : latest;
    }, null);
    
    if (!latestSubscription) {
      console.log(`No active subscription found for user ${userId}`);
      continue;
    }
    
    // Format the subscription data for Firestore
    const subscriptionData = {
      status: latestSubscription.status,
      planId: latestSubscription.items.data[0].price.id,
      subscriptionId: latestSubscription.id,
      environment: latestSubscription.livemode ? 'live' : 'test',
      currentPeriodEnd: admin.firestore.Timestamp.fromDate(
        new Date(latestSubscription.current_period_end * 1000)
      ),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      syncedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    // Check if we need to update the user
    const needsUpdate = needsSubscriptionUpdate(userData, subscriptionData);
    
    if (needsUpdate) {
      console.log(`User ${userId} needs subscription update`);
      
      if (!dryRun) {
        // Update Firestore document with subscription data
        const updateData = {
          // Add the customer ID if it's not already there
          ...(userData.stripeCustomerId ? {} : { stripeCustomerId: customer.id }),
          subscription: subscriptionData
        };
        
        await admin.firestore().collection('users').doc(userId).update(updateData);
        console.log(`Updated user ${userId} with subscription data`);
        
        results.usersUpdated++;
        results.updatedUsers.push({
          userId,
          email: userData.email,
          subscriptionId: latestSubscription.id,
          planId: subscriptionData.planId,
          status: subscriptionData.status
        });
      } else {
        console.log(`[DRY RUN] Would update user ${userId} with subscription data`);
      }
    } else {
      console.log(`User ${userId} already has up-to-date subscription information`);
    }
  }
}

/**
 * Load all active subscriptions for a customer
 * @param {string} customerId - Stripe customer ID
 * @param {Object} stripe - Stripe client
 * @returns {Array} Array of subscription objects
 */
async function loadCustomerSubscriptions(customerId, stripe) {
  const subscriptions = [];
  let hasMore = true;
  let startingAfter = null;
  
  while (hasMore) {
    const params = { 
      customer: customerId,
      status: 'active',  // We only care about active subscriptions
      limit: 100,
      expand: ['data.default_payment_method']
    };
    
    if (startingAfter) {
      params.starting_after = startingAfter;
    }
    
    const response = await stripe.subscriptions.list(params);
    
    subscriptions.push(...response.data);
    hasMore = response.has_more;
    
    if (response.data.length > 0) {
      startingAfter = response.data[response.data.length - 1].id;
    } else {
      hasMore = false;
    }
  }
  
  return subscriptions;
}

/**
 * Determines if a user needs their subscription data updated
 * @param {Object} userData - User data from Firestore
 * @param {Object} newSubscriptionData - New subscription data from Stripe
 * @returns {boolean} True if update is needed
 */
function needsSubscriptionUpdate(userData, newSubscriptionData) {
  // If user has no subscription, definitely update
  if (!userData.subscription) {
    return true;
  }
  
  const currentSub = userData.subscription;
  
  // Check if the subscription IDs are different
  if (currentSub.subscriptionId !== newSubscriptionData.subscriptionId) {
    return true;
  }
  
  // Check if statuses are different
  if (currentSub.status !== newSubscriptionData.status) {
    return true;
  }
  
  // Check if renewal dates are different
  if (currentSub.currentPeriodEnd) {
    const currentEndTime = currentSub.currentPeriodEnd.seconds || 0;
    const newEndTime = newSubscriptionData.currentPeriodEnd.seconds || 0;
    
    // Update if the new end time is more than a day different
    if (Math.abs(newEndTime - currentEndTime) > 86400) {
      return true;
    }
  } else {
    return true; // No current end date, so update
  }
  
  // No significant changes found
  return false;
}