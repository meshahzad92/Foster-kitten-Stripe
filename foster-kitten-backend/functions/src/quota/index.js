// functions/src/quota/index.js

/* eslint-disable no-undef */

// Import quota management functions
const countEntries = require('./countEntries');

// Export all quota functions
module.exports = {
  getUserQuotaCount: countEntries.getUserQuotaCount,
  getUserQuotaCountHttp: countEntries.getUserQuotaCountHttp
};