// functions/src/user/combined.js

/* eslint-disable no-undef */


const functions = require('firebase-functions');
const admin = require('firebase-admin');

/**
 * Combined function to cancel subscription and delete user account
 * This function should be called after user re-authentication
 */
exports.cancelSubscriptionAndDeleteAccount = functions.https.onCall(async (data, context) => {
  console.log("cancelSubscriptionAndDeleteAccount called");
  
  // Check authentication
  if (!context.auth) {
    console.error("Authentication required but user not logged in");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  const userId = context.auth.uid;
  console.log(`Starting combined cancellation and deletion process for user ${userId}`);
  
  try {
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
    
    // Step 3: Handle patient/kitten records - anonymize instead of deleting
    // This preserves medical history while removing personal data
    console.log(`Anonymizing patient/kitten records for user ${userId}`);
    
    // Get all patient records
    const patientsRef = admin.firestore().collection('users').doc(userId).collection('patients');
    const patientsSnapshot = await patientsRef.get();
    
    if (!patientsSnapshot.empty) {
      console.log(`Found ${patientsSnapshot.size} patient/kitten records to anonymize`);
      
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
          console.log(`Committing batch of ${operationCount} patient/kitten anonymizations`);
          await currentBatch.commit();
          currentBatch = admin.firestore().batch();
          operationCount = 0;
        }
      }
      
      // Commit any remaining operations
      if (operationCount > 0) {
        console.log(`Committing final batch of ${operationCount} patient/kitten anonymizations`);
        await currentBatch.commit();
      }
      
      console.log(`Successfully anonymized ${patientsSnapshot.size} patient/kitten records`);
    } else {
      console.log(`No patient/kitten records found for user ${userId}`);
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
      'preferences',
      'system' // Include system collection which may contain quota info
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
    
    return { 
      success: true, 
      message: 'Subscription canceled and account deleted successfully' 
    };
  } catch (error) {
    console.error(`Error in combined operation: ${error}`);
    throw new functions.https.HttpsError(
      'internal',
      `Failed to process request: ${error.message}`
    );
  }
});