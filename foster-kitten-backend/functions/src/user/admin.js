// functions/src/user/admin.js

/* eslint-disable no-undef */

const functions = require('firebase-functions');
const admin = require('firebase-admin');

/**
 * Promote a user to admin status
 * This can be called from the Firebase console or from client code with admin privileges
 */
exports.promoteUserToAdmin = functions.https.onCall(async (data, context) => {
  console.log("promoteUserToAdmin called with data:", JSON.stringify(data));
  
  // Check for authentication
  if (!context.auth) {
    console.error("Authentication required but user not logged in");
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }
  
  // Only allow super-admins or self-promotion for danielodysseuswenger@gmail.com
  const isSuperAdmin = context.auth.token.email === 'danielodysseuswenger@gmail.com';
  const isPromotingSelf = data.userId === context.auth.uid;
  
  // Immediately allow danielodysseuswenger@gmail.com to promote themselves
  if (isPromotingSelf && context.auth.token.email === 'danielodysseuswenger@gmail.com') {
    console.log("Self-promotion allowed for primary admin account");
  } else if (!isSuperAdmin) {
    console.error(`Permission denied: User ${context.auth.uid} is not a super-admin`);
    throw new functions.https.HttpsError('permission-denied', 'Only super-admins can promote other users');
  }
  
  const targetUserId = data.userId || context.auth.uid;
  
  try {
    // Get user document
    const userRef = admin.firestore().collection('users').doc(targetUserId);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      console.error(`User ${targetUserId} not found`);
      throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    // Update user document with admin role and flag
    await userRef.update({
      role: 'admin',
      isAdmin: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedBy: context.auth.uid
    });
    
    console.log(`User ${targetUserId} promoted to admin by ${context.auth.uid}`);
    
    // Set custom claim for the user (this is used by Firebase Auth)
    await admin.auth().setCustomUserClaims(targetUserId, { admin: true });
    
    return {
      success: true,
      message: `User ${targetUserId} has been promoted to admin`,
      userId: targetUserId
    };
  } catch (error) {
    console.error(`Error promoting user to admin: ${error}`);
    throw new functions.https.HttpsError(
      error.code === 'not-found' ? 'not-found' : 'internal',
      `Failed to promote user: ${error.message}`
    );
  }
});

/**
 * One-time setup function to ensure danielodysseuswenger@gmail.com is always an admin
 * This can be triggered manually from the Firebase console
 */
exports.ensurePrimaryAdmin = functions.https.onRequest(async (req, res) => {
  try {
    // Find user by email
    const userSnapshot = await admin.firestore().collection('users')
      .where('email', '==', 'danielodysseuswenger@gmail.com')
      .get();
    
    if (userSnapshot.empty) {
      res.status(404).send('Primary admin user not found');
      return;
    }
    
    const userDoc = userSnapshot.docs[0];
    const userId = userDoc.id;
    
    // Update Firestore document
    await admin.firestore().collection('users').doc(userId).update({
      role: 'admin',
      isAdmin: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedBy: 'system'
    });
    
    // Set custom claim
    await admin.auth().setCustomUserClaims(userId, { admin: true });
    
    res.status(200).send(`Primary admin status ensured for user ${userId}`);
  } catch (error) {
    console.error(`Error ensuring primary admin: ${error}`);
    res.status(500).send(`Error: ${error.message}`);
  }
});