// functions/src/subscriptions/webhook.js

/* eslint-disable no-undef */


const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Webhook to handle subscription status updates
exports.stripeWebhook = functions.https.onRequest(async (req, res) => {
  // Always respond with 200 at the end, even if errors occur
  // This prevents Stripe from retrying the webhook constantly
  let responseStatus = 200;
  let responseMessage = { received: true };
  
  try {
    console.log("Stripe webhook called");
    console.log("Request body:", JSON.stringify(req.body, null, 2));
    console.log("Request headers:", JSON.stringify(req.headers, null, 2));
    
    // Determine if this is a test webhook based on Stripe headers
    // const isTestMode = req.headers['stripe-test-event'] === 'true' || 
    //                   (req.body && req.body.livemode === false);
    const isTestMode = false;
                      
    console.log(`Webhook mode detected: ${isTestMode ? 'TEST' : 'LIVE'}`);
    
    // Get request data for signature verification
    let event;
    
    try {
      // Lazy-load Stripe only when function is invoked
      const Stripe = require('stripe');
      
      // Select the appropriate secret based on the mode
      // const stripeSecret = isTestMode
      //   ? process.env.STRIPE_SECRET_KEY_TEST || ''
      //   : process.env.STRIPE_SECRET_KEY_LIVE || '';
      const stripeSecret = process.env.STRIPE_SECRET_KEY_LIVE || '';
      
      // // Initialize Stripe with the appropriate secret
      const stripe = new Stripe(stripeSecret || "");
      
      // Get the appropriate webhook secret
      const signature = req.headers['stripe-signature'];
      const webhookSecret = process.env.STRIPE_SIGNATURE_LIVE || '';
      
      console.log(`Webhook signature: ${signature ? 'Present' : 'Missing'}`);
      console.log(`Webhook secret: ${webhookSecret ? 'Configured' : 'Not configured'}`);
      
      // Process the event differently based on whether signature verification is possible
      if (signature && webhookSecret) {
        try {
          // For signature verification, we need to use the raw body
          // Firebase Functions might provide it in different ways
          let rawBody;
          
          if (req.rawBody) {
            // If rawBody is directly available
            rawBody = req.rawBody;
          } else if (typeof req.body === 'string') {
            // If body is already a string
            rawBody = req.body;
          } else {
            // If body is parsed JSON, stringify it
            rawBody = JSON.stringify(req.body);
          }
          
          if (typeof rawBody === 'string') {
            rawBody = Buffer.from(rawBody);
          }
          
          // Verify and construct the webhook event
          event = stripe.webhooks.constructEvent(
            rawBody,
            signature,
            webhookSecret
          );
          console.log(`Event constructed successfully: ${event.type}`);
        } catch (err) {
          console.error('Webhook signature verification failed', err);
          responseStatus = 400;
          responseMessage = `Webhook Error: ${err instanceof Error ? err.message : 'Unknown error'}`;
          res.status(responseStatus).send(responseMessage);
          return;
        }
      } else {
        // If we don't have the webhook secret yet, parse event from request body
        // Note: This is less secure but allows testing without webhook signature
        event = req.body;
        console.log('Webhook signature verification skipped - using raw event data');
      }

      // Log the event type
      console.log('Webhook event received:', event.type);
      
      // Only log full event data for non-sensitive events to avoid logging PII
      if (event.type && !event.type.includes('payment_method')) {
        console.log('Event data:', JSON.stringify(event.data.object, null, 2));
      } else {
        console.log('Payment method event received (data omitted for security)');
      }
      
      // Process different event types
      await processWebhookEvent(event, stripe, isTestMode);
      
    } catch (processingError) {
      console.error(`Error processing webhook event: ${processingError}`);
      // We'll still return 200 to prevent Stripe from retrying,
      // but indicate there was an error in the response
      responseMessage = { received: true, error: processingError.message };
    }
  } catch (error) {
    console.error(`Critical error in webhook handler: ${error}`);
    // Only use 500 for truly critical errors that should trigger retries
    responseStatus = 500;
    responseMessage = `Critical webhook error: ${error.message}`;
  }
  
  // Send the response
  res.status(responseStatus).send(responseMessage);
});

/**
 * Process different types of Stripe webhook events
 * 
 * @param {Object} event - The Stripe event object
 * @param {Object} stripe - The initialized Stripe instance
 * @param {boolean} isTestMode - Whether this is a test mode event
 */
async function processWebhookEvent(event, stripe, isTestMode) {
  // Skip processing if event is missing
  if (!event || !event.type) {
    console.warn('Invalid event object received');
    return;
  }
  
  // Extract the event type
  const eventType = event.type;
  
  // Use the appropriate customer ID field based on mode
  const customerIdField = isTestMode ? 'stripeTestCustomerId' : 'stripeCustomerId';
  
  try {
    // Handle checkout session completion
    if (eventType === 'checkout.session.completed') {
      await handleCheckoutSessionCompleted(event, stripe, customerIdField, isTestMode);
    } 
    // Handle subscription events
    else if (eventType === 'customer.subscription.created' || eventType === 'customer.subscription.updated') {
      await handleSubscriptionUpdated(event, stripe, customerIdField, isTestMode);
    } 
    // Handle subscription deletion
    else if (eventType === 'customer.subscription.deleted') {
      await handleSubscriptionDeleted(event, customerIdField, isTestMode);
    }
    // Handle invoice events (useful for tracking payment statuses)
    else if (eventType === 'invoice.payment_succeeded' || eventType === 'invoice.payment_failed') {
      await handleInvoiceEvent(event, stripe, customerIdField, isTestMode);
    }
    // Other events can be handled here
    else {
      console.log(`Event type '${eventType}' not handled by this webhook`);
    }
  } catch (error) {
    console.error(`Error processing event type ${eventType}: ${error}`);
    // We don't throw here to prevent the webhook from failing
  }
}

/**
 * Handle checkout.session.completed event
 */
async function handleCheckoutSessionCompleted(event, stripe, customerIdField, isTestMode) {
  const session = event.data.object;
  
  // Only process subscription checkouts
  if (session.mode !== 'subscription') {
    console.log('Checkout session is not for a subscription');
    return;
  }
  
  const customerId = session.customer;
  const subscriptionId = session.subscription;
  const customerEmail = session.customer_details?.email;
  
  console.log(`Processing checkout.session.completed: Customer ID ${customerId}, Email: ${customerEmail}, Subscription: ${subscriptionId}`);
  
  try {
    // Get subscription details
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const status = subscription.status;
    const priceId = subscription.items.data[0].price.id;
    const currentPeriodEnd = new Date(subscription.current_period_end * 1000);
    
    console.log(`Subscription details: Status=${status}, PriceID=${priceId}, Expires=${currentPeriodEnd.toISOString()}`);
    
    // Prepare the subscription data
    const subscriptionData = {
      status,
      planId: priceId,
      subscriptionId,
      environment: isTestMode ? 'test' : 'live',
      currentPeriodEnd: admin.firestore.Timestamp.fromDate(currentPeriodEnd),
      createdAt: admin.firestore.Timestamp.now()
    };
    
    // Find user and update in a transaction
    await updateUserSubscriptionInTransaction(
      customerId, 
      customerEmail, 
      customerIdField, 
      subscriptionData
    );
    
    // Debug the subscription state
    await debugSubscriptionState(null, customerId, customerEmail);
  } catch (error) {
    console.error(`Error handling checkout.session.completed: ${error}`);
  }
}

/**
 * Handle customer.subscription.created or customer.subscription.updated events
 */
async function handleSubscriptionUpdated(event, stripe, customerIdField, isTestMode) {
  const subscription = event.data.object;
  const customerId = subscription.customer;
  const status = subscription.status;
  const priceId = subscription.items.data[0].price.id;
  const subscriptionId = subscription.id;
  const currentPeriodEnd = new Date(subscription.current_period_end * 1000);

  console.log(`Processing subscription update: Customer ID ${customerId}, Status: ${status}, Subscription: ${subscriptionId}`);

  try {
    // Get customer email from Stripe
    let customerEmail = null;
    try {
      const customer = await stripe.customers.retrieve(customerId);
      customerEmail = customer.email;
      console.log(`Retrieved customer email from Stripe: ${customerEmail}`);
    } catch (stripeError) {
      console.error(`Error retrieving customer from Stripe: ${stripeError}`);
    }
    
    // Prepare the subscription data
    const subscriptionData = {
      status,
      planId: priceId,
      subscriptionId,
      environment: isTestMode ? 'test' : 'live',
      currentPeriodEnd: admin.firestore.Timestamp.fromDate(currentPeriodEnd),
      updatedAt: admin.firestore.Timestamp.now()
    };
    
    // Update the user's subscription data
    await updateUserSubscriptionInTransaction(
      customerId, 
      customerEmail, 
      customerIdField,
      subscriptionData
    );
    
    // Debug the subscription state
    await debugSubscriptionState(null, customerId, customerEmail);
  } catch (error) {
    console.error(`Error handling subscription update: ${error}`);
  }
}

/**
 * Handle customer.subscription.deleted event
 */
async function handleSubscriptionDeleted(event, customerIdField, isTestMode) {
  const subscription = event.data.object;
  const customerId = subscription.customer;
  
  console.log(`Processing subscription deletion: Customer ID ${customerId}, Subscription: ${subscription.id}`);
  
  try {
    // Find the user with this customer ID
    const usersSnapshot = await admin.firestore()
      .collection('users')
      .where(customerIdField, '==', customerId)
      .get();
    
    if (usersSnapshot.empty) {
      console.warn(`No user found with Stripe customer ID: ${customerId}`);
      return;
    }
    
    const userDoc = usersSnapshot.docs[0];
    const userId = userDoc.id;
    console.log(`Found user ${userId} with Stripe customer ID ${customerId}`);
    
    // Update subscription status with direct update instead of transaction
    // This avoids potential transaction conflicts
    try {
      await admin.firestore().collection('users').doc(userId).update({
        subscription: {
          status: 'canceled',
          planId: subscription.items.data[0].price.id,
          subscriptionId: subscription.id,
          environment: isTestMode ? 'test' : 'live',
          currentPeriodEnd: admin.firestore.Timestamp.fromDate(new Date(subscription.current_period_end * 1000)),
          canceledAt: admin.firestore.Timestamp.now()
        }
      });
      
      console.log(`Marked subscription as canceled for user ${userId}`);
    } catch (updateError) {
      console.error(`Error updating subscription status to canceled: ${updateError}`);
      
      // Fallback to set with merge if update fails
      try {
        await admin.firestore().collection('users').doc(userId).set({
          subscription: {
            status: 'canceled',
            planId: subscription.items.data[0].price.id,
            subscriptionId: subscription.id,
            environment: isTestMode ? 'test' : 'live',
            currentPeriodEnd: admin.firestore.Timestamp.fromDate(new Date(subscription.current_period_end * 1000)),
            canceledAt: admin.firestore.Timestamp.now()
          }
        }, { merge: true });
        
        console.log(`Successfully used set with merge to cancel subscription for user ${userId}`);
      } catch (setError) {
        console.error(`Error using set with merge: ${setError}`);
      }
    }
  } catch (error) {
    console.error(`Error handling subscription deletion: ${error}`);
  }
}

/**
 * Handle invoice events (payment_succeeded, payment_failed)
 */
async function handleInvoiceEvent(event, stripe, customerIdField, isTestMode) {
  const invoice = event.data.object;
  const customerId = invoice.customer;
  const subscriptionId = invoice.subscription;
  const status = event.type === 'invoice.payment_succeeded' ? 'active' : 'past_due';
  
  if (!subscriptionId) {
    console.log('Invoice not related to subscription, skipping');
    return;
  }
  
  console.log(`Processing invoice event: Customer ID ${customerId}, Status: ${status}, Subscription: ${subscriptionId}`);
  
  try {
    // Get customer email from Stripe
    let customerEmail = null;
    try {
      const customer = await stripe.customers.retrieve(customerId);
      customerEmail = customer.email;
    } catch (stripeError) {
      console.error(`Error retrieving customer from Stripe: ${stripeError}`);
    }
    
    // Get subscription details if available
    try {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const priceId = subscription.items.data[0].price.id;
      const currentPeriodEnd = new Date(subscription.current_period_end * 1000);
      
      // Update the subscription status based on the invoice status
      const subscriptionData = {
        status: event.type === 'invoice.payment_succeeded' ? subscription.status : 'past_due',
        planId: priceId,
        subscriptionId,
        environment: isTestMode ? 'test' : 'live',
        currentPeriodEnd: admin.firestore.Timestamp.fromDate(currentPeriodEnd),
        lastInvoiceStatus: event.type.replace('invoice.', ''),
        lastInvoiceDate: admin.firestore.Timestamp.fromDate(new Date(invoice.created * 1000))
      };
      
      // Update the user's subscription data
      await updateUserSubscriptionInTransaction(
        customerId, 
        customerEmail, 
        customerIdField,
        subscriptionData
      );
    } catch (stripeError) {
      console.error(`Error retrieving subscription from Stripe: ${stripeError}`);
    }
  } catch (error) {
    console.error(`Error handling invoice event: ${error}`);
  }
}

/**
 * Update a user's subscription data in a transaction
 * 
 * @param {string} customerId - The Stripe customer ID
 * @param {string|null} customerEmail - The customer's email address
 * @param {string} customerIdField - The field name for the Stripe customer ID
 * @param {Object} subscriptionData - The subscription data to update
 */
async function updateUserSubscriptionInTransaction(customerId, customerEmail, customerIdField, subscriptionData) {
  console.log(`Attempting to update subscription for:
  Customer ID: ${customerId}
  Email: ${customerEmail}
  Customer ID Field: ${customerIdField}
  Subscription Data: ${JSON.stringify(subscriptionData, null, 2)}`);
  
  // Find user with customer ID first
  let usersSnapshot = await admin.firestore()
    .collection('users')
    .where(customerIdField, '==', customerId)
    .get();

  console.log(`Query results for ${customerIdField}=${customerId}: ${usersSnapshot.empty ? 'No results' : usersSnapshot.size + ' results'}`);

  // If no user found with customer ID and we have an email, try to find by email
  if (usersSnapshot.empty && customerEmail) {
    console.log(`No user found with customer ID. Looking for user with email: ${customerEmail}`);
    usersSnapshot = await admin.firestore()
      .collection('users')
      .where('email', '==', customerEmail)
      .get();
    
    console.log(`Query results for email=${customerEmail}: ${usersSnapshot.empty ? 'No results' : usersSnapshot.size + ' results'}`);
  }

  let userId = null;
  let userData = null;

  if (usersSnapshot.empty) {
    console.warn(`No user found with Stripe customer ID: ${customerId} or email: ${customerEmail}`);
    
    // Try to find the user in Authentication if we have an email
    if (customerEmail) {
      try {
        const userRecord = await admin.auth().getUserByEmail(customerEmail);
        if (userRecord && userRecord.uid) {
          userId = userRecord.uid;
          console.log(`Found user by Auth email lookup: ${userRecord.uid}`);
          
          // Check if the user document exists in Firestore
          const userDoc = await admin.firestore().collection('users').doc(userId).get();
          if (userDoc.exists) {
            userData = userDoc.data();
            console.log(`Found existing user document in Firestore: ${JSON.stringify(userData, null, 2)}`);
          } else {
            console.log(`No user document found in Firestore for uid: ${userId}, will create one`);
            // Create a basic user document if it doesn't exist
            await admin.firestore().collection('users').doc(userId).set({
              email: customerEmail,
              role: 'user',
              createdAt: admin.firestore.FieldValue.serverTimestamp()
            });
          }
        }
      } catch (authError) {
        console.error(`Error looking up user by email in Auth: ${authError}`);
        return;
      }
    }
    
    if (!userId) {
      console.error(`Could not find or create user for subscription update`);
      return;
    }
  } else {
    userId = usersSnapshot.docs[0].id;
    userData = usersSnapshot.docs[0].data();
    console.log(`Found user ${userId} with email ${userData.email}`);
  }
  
  // Use direct set with merge instead of transaction for more reliability
  try {
    const updateData = {
      subscription: subscriptionData
    };
    
    // Add the customer ID field if it's not set yet
    if (!userData || !userData[customerIdField]) {
      updateData[customerIdField] = customerId;
    }
    
    // Update the user document
    await admin.firestore().collection('users').doc(userId).set(updateData, { merge: true });
    console.log(`Successfully updated subscription for user ${userId}`);
    
    // Verify the update
    const updatedDoc = await admin.firestore().collection('users').doc(userId).get();
    console.log(`Updated user document:`, JSON.stringify(updatedDoc.data(), null, 2));
    
    return true;
  } catch (updateError) {
    console.error(`Error updating user subscription: ${updateError}`);
    return false;
  }
}

/**
 * Debug function to validate subscription state
 */
async function debugSubscriptionState(userId, customerId, customerEmail) {
  console.log('---------- DEBUG SUBSCRIPTION STATE ----------');
  console.log(`User ID: ${userId || 'Unknown'}`);
  console.log(`Customer ID: ${customerId || 'Unknown'}`);
  console.log(`Customer Email: ${customerEmail || 'Unknown'}`);
  
  // If we have a userId, check Firestore directly
  if (userId) {
    try {
      const userDoc = await admin.firestore().collection('users').doc(userId).get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        console.log('Firestore User Data:', JSON.stringify({
          email: userData.email,
          stripeCustomerId: userData.stripeCustomerId,
          stripeTestCustomerId: userData.stripeTestCustomerId,
          subscription: userData.subscription
        }, null, 2));
      } else {
        console.log('Firestore: User document does not exist');
      }
    } catch (error) {
      console.log('Firestore Error:', error);
    }
    
    // Check Auth email verification status
    try {
      const userRecord = await admin.auth().getUser(userId);
      console.log('Auth User Data:', JSON.stringify({
        uid: userRecord.uid,
        email: userRecord.email,
        emailVerified: userRecord.emailVerified
      }, null, 2));
    } catch (error) {
      console.log('Auth Error when checking by UID:', error);
    }
  }
  
  // If we have customer ID, check for users with that ID
  if (customerId) {
    try {
      const liveUsersSnapshot = await admin.firestore()
        .collection('users')
        .where('stripeCustomerId', '==', customerId)
        .get();
      
      console.log(`Users with stripeCustomerId=${customerId}: ${liveUsersSnapshot.empty ? 'None' : liveUsersSnapshot.size}`);
      
      const testUsersSnapshot = await admin.firestore()
        .collection('users')
        .where('stripeTestCustomerId', '==', customerId)
        .get();
      
      console.log(`Users with stripeTestCustomerId=${customerId}: ${testUsersSnapshot.empty ? 'None' : testUsersSnapshot.size}`);
    } catch (error) {
      console.log('Error checking customer ID in Firestore:', error);
    }
  }
  
  // If we have email, check Auth and Firestore by email
  if (customerEmail) {
    try {
      const userRecord = await admin.auth().getUserByEmail(customerEmail);
      console.log('Auth User Data by Email:', JSON.stringify({
        uid: userRecord.uid,
        email: userRecord.email,
        emailVerified: userRecord.emailVerified
      }, null, 2));
      
      // Check Firestore for this user
      const userDoc = await admin.firestore().collection('users').doc(userRecord.uid).get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        console.log('Firestore User Data by Auth UID:', JSON.stringify({
          email: userData.email,
          stripeCustomerId: userData.stripeCustomerId,
          stripeTestCustomerId: userData.stripeTestCustomerId,
          subscription: userData.subscription
        }, null, 2));
      }
    } catch (error) {
      console.log('Error checking by email:', error);
    }
    
    // Also check for other users with this email in Firestore
    try {
      const usersSnapshot = await admin.firestore()
        .collection('users')
        .where('email', '==', customerEmail)
        .get();
      
      console.log(`Users with email=${customerEmail}: ${usersSnapshot.empty ? 'None' : usersSnapshot.size}`);
      
      if (!usersSnapshot.empty) {
        usersSnapshot.docs.forEach(doc => {
          console.log(`User ${doc.id} data:`, JSON.stringify(doc.data(), null, 2));
        });
      }
    } catch (error) {
      console.log('Error checking email in Firestore:', error);
    }
  }
  
  console.log('-------------------------------------------');
}