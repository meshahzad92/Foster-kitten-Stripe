// functions/src/subscriptions/index.js

/* eslint-disable no-undef */

// Import subscription module functions
const checkout = require('./checkout');
const webhook = require('./webhook');
const management = require('./management');
const status = require('./status');
// Sync module removed temporarily

// Export all subscription functions
module.exports = {
  // Checkout functions
  createCheckoutSession: checkout.createCheckoutSession,
  createCheckoutSessionHttp: checkout.createCheckoutSessionHttp,
  
  // Webhook functions
  stripeWebhook: webhook.stripeWebhook,
  
  // Management functions
  createCustomerPortal: management.createCustomerPortal,
  createCustomerPortalHttp: management.createCustomerPortalHttp,
  createStripeCustomerManually: management.createStripeCustomerManually,
  cancelSubscription: management.cancelSubscription,
  cancelSubscriptionHttp: management.cancelSubscriptionHttp,
  manuallyCreateSubscription: management.manuallyCreateSubscription,
  
  // Status endpoints
  getSubscriptionStatus: status.getSubscriptionStatus,
  checkSubscriptionAPI: status.checkSubscriptionAPI
  
  // Sync functions removed
}