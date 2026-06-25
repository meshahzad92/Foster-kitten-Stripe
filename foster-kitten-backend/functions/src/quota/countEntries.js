// functions/src/quota/countEntries.js

/* eslint-disable no-undef */
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({
  origin: true, // Allow requests from any origin in development
  credentials: true
});

/**
 * HTTP Version - Get the entry count for a user across all patients and entries
 * This provides better CORS support for local development
 */
exports.getUserQuotaCountHttp = functions.https.onRequest((req, res) => {
  // Enable CORS using the cors middleware
  return cors(req, res, async () => {
    try {
      console.log("getUserQuotaCountHttp called", req.method, req.headers.origin);
      
      // Only allow POST requests
      if (req.method !== 'POST' && req.method !== 'OPTIONS') {
        console.log("Method not allowed:", req.method);
        return res.status(405).json({error: 'Method not allowed'});
      }
      
      // For preflight requests, just return with CORS headers
      if (req.method === 'OPTIONS') {
        console.log("Handling OPTIONS preflight request");
        return res.status(204).send('');
      }
      
      // Check for authorization header
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.error("No valid authorization header");
        return res.status(401).json({error: 'Unauthorized - Missing or invalid token'});
      }
      
      // Verify the Firebase token
      let decodedToken;
      try {
        const idToken = authHeader.split('Bearer ')[1];
        decodedToken = await admin.auth().verifyIdToken(idToken);
        console.log(`Token verified for user: ${decodedToken.uid}`);
      } catch (tokenError) {
        console.error(`Token verification failed: ${tokenError}`);
        return res.status(401).json({error: 'Unauthorized - Invalid token'});
      }
      
      const userId = decodedToken.uid;
      console.log(`Getting count for user: ${userId}`);
      
      // Your counting logic here - same as the callable function
      // Get user document to check if they're an admin
      const userDoc = await admin.firestore().collection('users').doc(userId).get();
      const userData = userDoc.exists ? userDoc.data() : {};
      
      // Determine entry limit based on subscription tier or admin status
      let entryLimit = 1000; // Default for basic plan
      
      if (userData.isAdmin || userData.role === 'admin') {
        entryLimit = 10000; // Higher limit for admins
      } else if (userData.subscription && userData.subscription.status === 'active') {
        if (userData.subscription.planId === 'price_your_premium_price_id') {
          entryLimit = 5000; // Premium plan
        }
      }
      
      // Count entries using a similar approach to syncUserEntryCount but with admin permissions
      let totalEntries = 0;
      
      // Method 1: Count through patient collection first
      try {
        const patientsRef = admin.firestore().collection(`users/${userId}/patients`);
        const patientsSnapshot = await patientsRef.get();
        
        console.log(`Found ${patientsSnapshot.size} patients`);
        
        // For each patient, count progress entries
        for (const patientDoc of patientsSnapshot.docs) {
          const patientId = patientDoc.id;
          
          try {
            const progressRef = admin.firestore().collection(`users/${userId}/patients/${patientId}/progress`);
            const progressSnapshot = await progressRef.get();
            
            console.log(`Patient ${patientId} has ${progressSnapshot.size} entries`);
            totalEntries += progressSnapshot.size;
          } catch (patientError) {
            console.warn(`Error counting entries for patient ${patientId}: ${patientError.message}`);
          }
        }
        
        console.log(`Total entries found with method 1: ${totalEntries}`);
      } catch (error) {
        console.error('Error counting entries with method 1:', error);
      }
      
      // Method 2: Try a different approach if method 1 found no entries
      if (totalEntries === 0) {
        try {
          // Use collectionGroup query as admin (which works without special indexes)
          const progressSnapshot = await admin.firestore()
            .collectionGroup('progress')
            .where('userId', '==', userId)
            .get();
            
          totalEntries = progressSnapshot.size;
          console.log(`Total entries found with method 2: ${totalEntries}`);
          
          // Alternative if there's no userId field
          if (totalEntries === 0) {
            const allProgressDocs = await admin.firestore()
              .collectionGroup('progress')
              .get();
              
            // Filter manually by path to find entries for this user
            const userDocs = allProgressDocs.docs.filter(doc => 
              doc.ref.path.includes(`users/${userId}/`)
            );
            
            totalEntries = userDocs.length;
            console.log(`Total entries found with path filtering: ${totalEntries}`);
          }
        } catch (error) {
          console.error('Error counting entries with method 2:', error);
        }
      }
      
      // Method 3: If all else fails, look for system/quota document
      if (totalEntries === 0) {
        try {
          const quotaDoc = await admin.firestore()
            .collection('users')
            .doc(userId)
            .collection('system')
            .doc('quota')
            .get();
            
          if (quotaDoc.exists) {
            const data = quotaDoc.data();
            totalEntries = data.entriesCount || 0;
            console.log(`Using stored count from quota document: ${totalEntries}`);
          }
        } catch (error) {
          console.error('Error reading quota document:', error);
        }
      }
      
      // Update the quota document with our count
      try {
        await admin.firestore()
          .collection('users')
          .doc(userId)
          .collection('system')
          .doc('quota')
          .set({
            entriesCount: totalEntries,
            entriesLimit: entryLimit,
            lastUpdated: admin.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
        
        console.log(`Updated quota document with count: ${totalEntries}/${entryLimit}`);
      } catch (error) {
        console.error('Error updating quota document:', error);
      }
      
      // Send response with proper CORS headers
      return res.json({
        count: totalEntries,
        limit: entryLimit
      });
    } catch (error) {
      console.error('Error in getUserQuotaCountHttp:', error);
      return res.status(500).json({error: `Failed to get entry count: ${error.message}`});
    }
  });
});

/**
 * Get the entry count for a user across all patients and entries
 * This runs with admin permissions to overcome client-side permission issues
 */
exports.getUserQuotaCount = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
  }

  const userId = context.auth.uid;
  console.log(`Getting entry count for user: ${userId}`);
  
  try {
    // Get user document to check if they're an admin
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    const userData = userDoc.exists ? userDoc.data() : {};
    
    // Determine entry limit based on subscription tier or admin status
    let entryLimit = 1000; // Default for basic plan
    
    if (userData.isAdmin || userData.role === 'admin') {
      entryLimit = 10000; // Higher limit for admins
    } else if (userData.subscription && userData.subscription.status === 'active') {
      if (userData.subscription.planId === 'price_your_premium_price_id') {
        entryLimit = 5000; // Premium plan
      }
    }
    
    // Count entries using a similar approach to syncUserEntryCount but with admin permissions
    let totalEntries = 0;
    
    // Method 1: Count through patient collection first
    try {
      const patientsRef = admin.firestore().collection(`users/${userId}/patients`);
      const patientsSnapshot = await patientsRef.get();
      
      console.log(`Found ${patientsSnapshot.size} patients`);
      
      // For each patient, count progress entries
      for (const patientDoc of patientsSnapshot.docs) {
        const patientId = patientDoc.id;
        
        try {
          const progressRef = admin.firestore().collection(`users/${userId}/patients/${patientId}/progress`);
          const progressSnapshot = await progressRef.get();
          
          console.log(`Patient ${patientId} has ${progressSnapshot.size} entries`);
          totalEntries += progressSnapshot.size;
        } catch (patientError) {
          console.warn(`Error counting entries for patient ${patientId}: ${patientError.message}`);
        }
      }
      
      console.log(`Total entries found with method 1: ${totalEntries}`);
    } catch (error) {
      console.error('Error counting entries with method 1:', error);
    }
    
    // Method 2: Try a different approach if method 1 found no entries
    if (totalEntries === 0) {
      try {
        // Use collectionGroup query as admin (which works without special indexes)
        const progressSnapshot = await admin.firestore()
          .collectionGroup('progress')
          .where('userId', '==', userId)
          .get();
          
        totalEntries = progressSnapshot.size;
        console.log(`Total entries found with method 2: ${totalEntries}`);
        
        // Alternative if there's no userId field
        if (totalEntries === 0) {
          const allProgressDocs = await admin.firestore()
            .collectionGroup('progress')
            .get();
            
          // Filter manually by path to find entries for this user
          const userDocs = allProgressDocs.docs.filter(doc => 
            doc.ref.path.includes(`users/${userId}/`)
          );
          
          totalEntries = userDocs.length;
          console.log(`Total entries found with path filtering: ${totalEntries}`);
        }
      } catch (error) {
        console.error('Error counting entries with method 2:', error);
      }
    }
    
    // Method 3: If all else fails, look for system/quota document
    if (totalEntries === 0) {
      try {
        const quotaDoc = await admin.firestore()
          .collection('users')
          .doc(userId)
          .collection('system')
          .doc('quota')
          .get();
          
        if (quotaDoc.exists) {
          const data = quotaDoc.data();
          totalEntries = data.entriesCount || 0;
          console.log(`Using stored count from quota document: ${totalEntries}`);
        }
      } catch (error) {
        console.error('Error reading quota document:', error);
      }
    }
    
    // Update the quota document with our count
    try {
      await admin.firestore()
        .collection('users')
        .doc(userId)
        .collection('system')
        .doc('quota')
        .set({
          entriesCount: totalEntries,
          entriesLimit: entryLimit,
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      
      console.log(`Updated quota document with count: ${totalEntries}/${entryLimit}`);
    } catch (error) {
      console.error('Error updating quota document:', error);
    }
    
    return {
      count: totalEntries,
      limit: entryLimit
    };
  } catch (error) {
    console.error('Error in getUserEntryCount:', error);
    throw new functions.https.HttpsError('internal', `Failed to get entry count: ${error.message}`);
  }
});