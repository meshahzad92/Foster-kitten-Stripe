//functions/src/auth/stripe.js
/* eslint-disable no-undef */

const Stripe = require('stripe');
const functions = require('firebase-functions');
// const admin = require('firebase-admin');
// const cors = require('cors')({
//   origin: true,
//   credentials: true
// });
  
  exports.createSetupIntent = functions.https.onCall(async (data, context) => {

	console.log("createCheckoutSession called with data:", data);
	console.log("Auth context:", context.auth ? `User ID: ${context.auth.uid}` : "No auth");

	if (!context.auth) {
		console.error("Authentication required but user not logged in");
		throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
	}
	if (!data.customerId || typeof data.customerId !== 'string') {
		throw new functions.https.HttpsError(
			'invalid-argument',
			'Valid customerId is required'
		);
		}
	
	// 2. Create SetupIntent for the Stripe Customer
	try{
		// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_TEST, {
		//	apiVersion: "2023-10-16"});
		const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_LIVE, {
			apiVersion: "2023-10-16"});
		const setupIntent = await stripe.setupIntents.create({
			customer: data.customerId, // Passed from frontend
			payment_method_types: ["card"],
		});
	
		// 3. Return the clientSecret to frontend
		return { clientSecret: setupIntent.client_secret };
	}
	catch{
		functions.logger.error('Stripe API error:', err);
		throw new functions.https.HttpsError(
			'internal',
			'Failed to create payment session'
		);		
	}
  });
  