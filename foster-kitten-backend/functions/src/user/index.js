// functions/src/user/index.js

/* eslint-disable no-undef */


// Import user module functions
const account = require('./account');
const admin = require('./admin');
const combined = require('./combined');

// Export all user account functions
module.exports = {
  // Account management functions
  deleteUserAccount: account.deleteUserAccount,
  deleteUserAccountHttp: account.deleteUserAccountHttp,
  
  // Admin functions
  promoteUserToAdmin: admin.promoteUserToAdmin,
  ensurePrimaryAdmin: admin.ensurePrimaryAdmin,
  
  // Combined functions
  cancelSubscriptionAndDeleteAccount: combined.cancelSubscriptionAndDeleteAccount
};