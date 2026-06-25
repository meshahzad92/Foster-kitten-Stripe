// functions/src/auth/index.js

/* eslint-disable no-undef */

const stripe = require('./stripe');

module.exports = {
  // Stripe functions
  createSetupIntent: stripe.createSetupIntent
}

