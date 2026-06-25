// functions/src/quota/userQuota.js

/* eslint-disable no-undef */
const functions = require('firebase-functions');
const admin = require('firebase-admin');

/**
 * Get the current entry count and quota limit for a user
 * This function runs with admin privileges and can access all collections
 */
exports.getUserQuotaCount = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  try {
    const userId = context.auth.uid;
    console.log(`Getting quota count for user: ${userId}`);
    
    // Define where entries might be stored based on your app structure
    const possibleCollections = [
      // Direct entries collection
      admin.firestore().collection('users').doc(userId).collection('entries'),
      // Weight entries collection
      admin.firestore().collection('users').doc(userId).collection('weightEntries'),
      // Stool entries collection
      admin.firestore().collection('users').doc(userId).collection('stoolEntries'),
      // Check in patient records (if that's where your entries are)
      admin.firestore().collection('users').doc(userId).collection('patients')
    ];

    // Get user's subscription data to determine quota limit
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    const userData = userDoc.data() || {};
    
    // Default quota limit based on subscription tier
    let quotaLimit = 1000; // Basic plan default
    
    if (userData.subscription) {
      // Adjust limit based on plan
      if (userData.subscription.planId === 'premium_plan_id') {
        quotaLimit = 5000; // Higher limit for premium users
      }

      // Allow unlimited for admins
      if (userData.isAdmin || userData.role === 'admin') {
        quotaLimit = Infinity;
      }
    }
    
    // Get count from each possible collection
    let totalCount = 0;
    
    // Parallel collection counting
    const counts = await Promise.all(possibleCollections.map(async (collection) => {
      try {
        // Use collection count if available (better performance)
        // Note: This may need adjustment based on your Firestore usage
        const snapshot = await collection.count().get();
        return snapshot.data().count;
      } catch (error) {
        console.log(`Count not available for collection, fallback to query: ${error.message}`);
        try {
          // Fallback to limit query if count() not available
          const snapshot = await collection.limit(quotaLimit + 1).get();
          return snapshot.size;
        } catch (innerError) {
          console.error(`Error getting count: ${innerError.message}`);
          return 0;
        }
      }
    }));
    
    // Sum up all counts
    totalCount = counts.reduce((sum, count) => sum + count, 0);
    
    console.log(`Quota count for user ${userId}: ${totalCount}/${quotaLimit}`);
    
    return {
      count: totalCount,
      limit: quotaLimit
    };
  } catch (error) {
    console.error('Error getting quota count:', error);
    throw new functions.https.HttpsError('internal', `Failed to get quota count: ${error.message}`);
  }
});