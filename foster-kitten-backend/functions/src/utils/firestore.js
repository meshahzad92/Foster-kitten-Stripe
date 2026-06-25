// functions/src/utils/firestore.js

/* eslint-disable no-undef */

const admin = require('firebase-admin');

/**
 * Get a user by Stripe customer ID
 * @param {string} customerId - Stripe customer ID
 * @param {string} customerIdField - Field name for the Stripe customer ID
 * @returns {Promise<Object|null>} User data and ID, or null if not found
 */
exports.getUserByStripeCustomerId = async (customerId, customerIdField = 'stripeCustomerId') => {
  try {
    const usersSnapshot = await admin.firestore()
      .collection('users')
      .where(customerIdField, '==', customerId)
      .get();
    
    if (usersSnapshot.empty) {
      return null;
    }
    
    const userDoc = usersSnapshot.docs[0];
    return {
      id: userDoc.id,
      data: userDoc.data()
    };
  } catch (error) {
    console.error(`Error fetching user by Stripe customer ID: ${error}`);
    return null;
  }
};

/**
 * Update a user's subscription status
 * @param {string} userId - User ID
 * @param {Object} subscriptionData - Subscription data to update
 * @returns {Promise<boolean>} Success status
 */
exports.updateUserSubscription = async (userId, subscriptionData) => {
  try {
    await admin.firestore().collection('users').doc(userId).update({
      subscription: subscriptionData
    });
    return true;
  } catch (error) {
    console.error(`Error updating user subscription: ${error}`);
    return false;
  }
};