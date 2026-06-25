// functions/src/user/account.js

/* eslint-disable no-undef */


const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({
  origin: true,
  credentials: true
});

// Delete user account and associated data
exports.deleteUserAccount = functions.https.onCall(async (data, context) => {
  console.log("deleteUserAccount called");
  
  // Enhanced auth checking with detailed logging
  if (!context.auth) {
    console.error("Authentication required but user not logged in");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  const userId = context.auth.uid;
  console.log(`Authenticated user: ${userId}, email: ${context.auth.token.email || 'unknown'}`);
  console.log(`Request received from IP: ${context.rawRequest.ip || 'unknown'}`);
  
  try {
    console.log(`Starting account deletion process for user ${userId}`);
    
    // Step 1: Get user data
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      console.error(`User ${userId} not found in Firestore`);
      throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    console.log(`Found user data for ${userId}; email: ${userData.email || 'unknown'}`);
    
    // Step 2: If user has a Stripe subscription, cancel it first
    const stripeCustomerId = userData.stripeCustomerId || userData.stripeTestCustomerId;
    
    if (stripeCustomerId) {
      console.log(`User has Stripe customer ID: ${stripeCustomerId}. Cancelling subscriptions.`);
      
      try {
        // Lazy-load Stripe only when needed
        const Stripe = require('stripe');
        
        // Determine which Stripe key to use
        const isTestCustomer = !!userData.stripeTestCustomerId;
        const stripeKey = isTestCustomer 
          ? functions.config().stripe?.test_secret || ''
          : functions.config().stripe?.secret || '';
        
        console.log(`Using ${isTestCustomer ? 'TEST' : 'LIVE'} Stripe environment`);
        
        if (!stripeKey) {
          console.warn(`Stripe key not configured for ${isTestCustomer ? 'test' : 'production'} environment`);
        } else {
          const stripe = Stripe(stripeKey);
          
          // Find and cancel all active subscriptions
          const subscriptions = await stripe.subscriptions.list({
            customer: stripeCustomerId,
            status: 'active'
          });
          
          console.log(`Found ${subscriptions.data.length} active subscriptions for customer ${stripeCustomerId}`);
          
          for (const subscription of subscriptions.data) {
            console.log(`Cancelling Stripe subscription ${subscription.id}`);
            
            // Cancel immediately (not at period end)
            await stripe.subscriptions.cancel(subscription.id);
            console.log(`Subscription ${subscription.id} cancelled`);
          }
        }
      } catch (stripeError) {
        console.error(`Error cancelling subscriptions: ${stripeError}`);
        // Continue with deletion even if subscription cancellation fails
      }
    }
    
    // Step 3: Handle patient records - anonymize instead of deleting
    // This preserves medical history while removing personal data
    console.log(`Anonymizing patient records for user ${userId}`);
    
    // Get all patient records
    const patientsRef = admin.firestore().collection('users').doc(userId).collection('patients');
    const patientsSnapshot = await patientsRef.get();
    
    if (!patientsSnapshot.empty) {
      console.log(`Found ${patientsSnapshot.size} patient records to anonymize`);
      
      // Use batched writes for better performance and atomicity
      const maxBatchSize = 500;
      let currentBatch = admin.firestore().batch();
      let operationCount = 0;
      
      for (const patientDoc of patientsSnapshot.docs) {
        const patientRef = patientDoc.ref;
        
        // Anonymize patient by removing personal identifier fields but keeping medical data
        currentBatch.update(patientRef, {
          caregiver: 'Anonymous',
          caregiverDeleted: true,
          caregiverEmail: null, // Remove email reference
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        });
        
        operationCount++;
        
        // If batch is full, commit it and start a new one
        if (operationCount >= maxBatchSize) {
          console.log(`Committing batch of ${operationCount} patient anonymizations`);
          await currentBatch.commit();
          currentBatch = admin.firestore().batch();
          operationCount = 0;
        }
      }
      
      // Commit any remaining operations
      if (operationCount > 0) {
        console.log(`Committing final batch of ${operationCount} patient anonymizations`);
        await currentBatch.commit();
      }
      
      console.log(`Successfully anonymized ${patientsSnapshot.size} patient records`);
    } else {
      console.log(`No patient records found for user ${userId}`);
    }
    
    // Step 4: Delete other user collections (entries, settings, etc.)
    // Note: This only handles direct subcollections
    const userRef = admin.firestore().collection('users').doc(userId);
    
    // Common subcollections to check for
    const subcollections = [
      'entries', 
      'weightEntries', 
      'stoolEntries',
      'settings', 
      'notifications',
      'preferences'
    ];
    
    for (const collName of subcollections) {
      try {
        const collRef = userRef.collection(collName);
        const snapshot = await collRef.limit(1000).get(); // Limit to reasonable batch size
        
        if (!snapshot.empty) {
          console.log(`Deleting ${snapshot.size} documents from ${collName} collection`);
          
          // Delete in batches
          let batch = admin.firestore().batch();
          let count = 0;
          
          snapshot.docs.forEach((doc) => {
            batch.delete(doc.ref);
            count++;
            
            if (count >= 500) { // Firestore batch limit
              batch.commit();
              batch = admin.firestore().batch();
              count = 0;
            }
          });
          
          if (count > 0) {
            await batch.commit();
          }
          
          console.log(`Deleted ${snapshot.size} documents from ${collName} collection`);
        }
      } catch (error) {
        console.warn(`Error cleaning up ${collName} collection: ${error.message}`);
        // Continue with deletion process even if some collections fail
      }
    }
    
    // Step 5: Delete user document from Firestore
    await admin.firestore().collection('users').doc(userId).delete();
    console.log(`Deleted user document for ${userId}`);
    
    // Step 6: Delete the user from Firebase Authentication
    await admin.auth().deleteUser(userId);
    console.log(`Deleted auth record for ${userId}`);
    
    return { success: true, message: 'Account deleted successfully' };
  } catch (error) {
    console.error(`Error deleting user account: ${error}`);
    throw new functions.https.HttpsError(
      'internal',
      `Failed to delete account: ${error.message}`
    );
  }
});

// HTTP version of deleteUserAccount with CORS support
exports.deleteUserAccountHttp = functions.https.onRequest((req, res) => {
  // Enable CORS using the cors middleware
  cors(req, res, async () => {
    try {
      console.log("deleteUserAccountHttp function called");
      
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
      console.log(`Starting account deletion for user ${userId}`);
      
      // Implementation follows the same logic as the callable function above
      // Get user data
      const userDoc = await admin.firestore().collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        console.error(`User ${userId} not found`);
        res.status(404).json({error: 'User not found'});
        return;
      }
      
      const userData = userDoc.data();
      console.log(`Found user data for ${userId}`);
      
      // Cancel Stripe subscriptions if any
      if (userData.stripeCustomerId) {
        console.log(`User has Stripe customer ID: ${userData.stripeCustomerId}. Cancelling subscriptions.`);
        
        try {
          // Lazy-load Stripe only when needed
          const Stripe = require('stripe');
          const stripe = Stripe(functions.config().stripe?.secret || '');
          
          // Find and cancel all active subscriptions
          const subscriptions = await stripe.subscriptions.list({
            customer: userData.stripeCustomerId,
            status: 'active'
          });
          
          for (const subscription of subscriptions.data) {
            console.log(`Cancelling Stripe subscription ${subscription.id}`);
            await stripe.subscriptions.cancel(subscription.id);
          }
        } catch (stripeError) {
          console.error(`Error cancelling subscriptions: ${stripeError}`);
          // Continue with deletion even if subscription cancellation fails
        }
      }
      
      // Anonymize patient records
      const patientsRef = admin.firestore().collection('users').doc(userId).collection('patients');
      const patientsSnapshot = await patientsRef.get();
      
      if (!patientsSnapshot.empty) {
        const batch = admin.firestore().batch();
        
        patientsSnapshot.docs.forEach(patientDoc => {
          const patientRef = patientDoc.ref;
          
          // Anonymize patient data
          batch.update(patientRef, {
            caregiver: 'Anonymous',
            caregiverDeleted: true,
            lastUpdated: admin.firestore.FieldValue.serverTimestamp()
          });
        });
        
        await batch.commit();
      }
      
      // Delete user account
      await admin.auth().deleteUser(userId);
      console.log(`Deleted auth record for ${userId}`);
      
      res.status(200).json({success: true, message: 'Account deleted successfully'});
    } catch (error) {
      console.error(`Error deleting user account: ${error}`);
      res.status(500).json({error: 'Failed to delete account'});
    } finally {
      res.end();
    }  
  });
});