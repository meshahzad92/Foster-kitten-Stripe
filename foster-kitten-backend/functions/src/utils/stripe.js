// functions/src/utils/stripe.js

/* eslint-disable no-undef */

const functions = require('firebase-functions');

/**
 * Get the appropriate Stripe instance based on the environment
 * @param {boolean} isTestMode - Whether to use test mode
 * @returns {Object} Stripe instance
 */
exports.getStripe = (isTestMode = false) => {
  const Stripe = require('stripe');
  
  // Get the appropriate secret based on mode
  const stripeSecret = isTestMode
    ? functions.config().stripe?.test_secret || ''
    : functions.config().stripe?.secret || '';
  
  return Stripe(stripeSecret);
};

/**
 * Get the appropriate webhook secret based on the environment
 * @param {boolean} isTestMode - Whether to use test mode
 * @returns {string} Webhook secret
 */
exports.getWebhookSecret = (isTestMode = false) => {
  return isTestMode
    ? functions.config().stripe?.test_webhook_secret || ''
    : functions.config().stripe?.webhook_secret || '';
};

/**
 * Get the appropriate customer ID field based on the environment
 * @param {boolean} isTestMode - Whether to use test mode
 * @returns {string} Customer ID field name
 */
exports.getCustomerIdField = (isTestMode = false) => {
  return isTestMode ? 'stripeTestCustomerId' : 'stripeCustomerId';
};