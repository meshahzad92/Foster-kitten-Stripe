/**
 * File: SubscriptionPage.tsx
 * Path: src/features/subscriptions/pages
 */

// src/features/subscription/pages/SubscriptionPage.tsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/context/AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "@/config/firebase";
import { loadStripe } from "@stripe/stripe-js";
import { httpsCallable } from "firebase/functions";
import { functions } from "@/config/firebase";
import type { AuthenticatedPageProps } from "@/types/pages";
import SubscriptionPlans, {
  SUBSCRIPTION_PLANS,
} from "../components/SubscriptionPlans";

//This is needed when using a stripe instance intead of stripe payment link for subscription
// const stripePublishableKey = true
//   ? import.meta.env.VITE_REACT_APP_STRIPE_KEY_TEST as string // Test key
//   : import.meta.env.VITE_REACT_APP_STRIP_KEY_LIVE as string; // Live key

//   if (!stripePublishableKey) {
//     throw new Error('Stripe publishable key is not defined');
//   }
// console.log(`Stripe publishable key:`, stripePublishableKey)

// Initialize Stripe with the appropriate key
// const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : Promise.reject(new Error('Stripe publishable key is not defined'));

// Your Firebase project ID and region
const FIREBASE_PROJECT_ID = "foster-kitten-tracker"; // Replace with your actual project ID
const FIREBASE_REGION = "us-central1"; // Replace with your actual region

const SubscriptionPage: React.FC<AuthenticatedPageProps> = ({
  currentUser,
}) => {
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageReady, setPageReady] = useState(false);
  const checkoutInProgress = useRef(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if there's a selected plan from the location state
  const selectedPlanId = location.state?.selectedPlan;

  // Initialize page
  useEffect(() => {
    const initPage = async () => {
      try {
        // Set a timeout to ensure we don't stay on loading screen forever
        setTimeout(() => {
          if (!pageReady) {
            console.log("Timeout reached, forcing page to display");
            setPageReady(true);
          }
        }, 5000);

        // Verify authentication
        if (!auth.currentUser) {
          console.error("No authenticated user found");
          setError("Authentication required. Please log in again.");
          setPageReady(true);
          return;
        }

        // console.log("User authenticated:", auth.currentUser.uid);

        // Fetch subscription data
        try {
          const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
          const userData = userDoc.data();

          if (userData?.subscription) {
            console.log("Found subscription:", userData.subscription);
            setSubscription(userData.subscription);
          } else {
            console.log("No subscription found for user");
          }
        } catch (subscriptionError) {
          console.warn("Could not load subscription info:", subscriptionError);
        }

        // Page is ready to display
        setPageReady(true);

        // Auto-subscribe if plan was selected
        if (selectedPlanId && !checkoutInProgress.current) {
          console.log("Auto-initiating subscription for plan:", selectedPlanId);
          setTimeout(() => {
            handleSubscribe(selectedPlanId);
          }, 1000);
        }
      } catch (err) {
        console.error("Error initializing subscription page:", err);
        setError("Failed to initialize subscription page");
        setPageReady(true);
      }
    };

    initPage();
  }, [selectedPlanId]);

  // Create checkout session
  // const createCheckoutSession = async (planId: string) => {
  //   // Get the selected plan
  //   const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
  //   if (!plan) {
  //     throw new Error('Invalid plan selected');
  //   }

  //   // Ensure we have an authenticated user
  //   if (!auth.currentUser) {
  //     throw new Error("User not authenticated");
  //   }

  //   // const isDevelopment = window.location.hostname === 'localhost';
  //   console.log("Using Stripe mode:", isDevelopment ? "TEST" : "LIVE");

  //   try {
  //     if (isDevelopment) {
  //       // Use Firebase callable function directly when in development
  //       console.log("Using callable function for development");
  //       const createCheckoutSessionCallable = httpsCallable(functions, 'createCheckoutSession');
  //       const result = await createCheckoutSessionCallable({
  //         planId: plan.stripePriceId,
  //         successUrl: window.location.origin + '/subscription/success',
  //         cancelUrl: window.location.origin + '/subscription'
  //       });

  //       console.log("Callable function result:", result.data);
  //       return (result.data as { sessionId: string }).sessionId;
  //     } else {
  //       // For production, use the HTTP version
  //       // Get a fresh token
  //       const token = await auth.currentUser.getIdToken(true);
  //       console.log("Got fresh token, length:", token.length);

  //       // The URL for your HTTP Cloud Function
  //       const functionUrl = `https://${FIREBASE_REGION}-${FIREBASE_PROJECT_ID}.cloudfunctions.net/createCheckoutSessionHttp`;
  //       console.log("Calling function URL:", functionUrl);

  //       // Make a direct HTTP request to the function with the token in the header
  //       const response = await fetch(functionUrl, {
  //         method: 'POST',
  //         headers: {
  //           'Content-Type': 'application/json',
  //           'Authorization': `Bearer ${token}`
  //         },
  //         body: JSON.stringify({
  //           planId: plan.stripePriceId,
  //           successUrl: window.location.origin + '/subscription/success',
  //           cancelUrl: window.location.origin + '/subscription'
  //         })
  //       });

  //       if (!response.ok) {
  //         const errorText = await response.text();
  //         console.error("Function returned error:", response.status, errorText);
  //         throw new Error(`Function returned ${response.status}: ${errorText}`);
  //       }

  //       const data = await response.json();
  //       return data.sessionId;
  //     }
  //   } catch (err) {
  //     console.error("Checkout session creation error:", err);
  //     throw err;
  //   }
  // };

  // Handle subscribing to a plan
  const handleSubscribe = async (planId: string) => {
    // Prevent duplicate checkout attempts
    if (checkoutInProgress.current) {
      console.log("Checkout already in progress");
      return;
    }

    checkoutInProgress.current = true;
    setLoading(true);
    setError(null);

    try {
      console.log("Starting subscription process for plan:", planId);

      // Use environment-specific Stripe checkout links
      const checkoutUrl =
        "https://buy.stripe.com/test_3cs1704MO4sfg1y289" +
        "?prefilled_email=" +
        currentUser.email;
      // ? 'https://buy.stripe.com/test_3cs1704MO4sfg1y289' // Test mode link
      // : 'https://buy.stripe.com/28o8wH7SD94MfRK7st';     // Live mode link

      console.log("Redirecting to Stripe checkout:", checkoutUrl);

      // Redirect to the Stripe-hosted checkout page
      window.location.href = checkoutUrl;
    } catch (err) {
      console.error("Error in subscription process:", err);
      setError(
        `Failed to start subscription process: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
      checkoutInProgress.current = false;
      setLoading(false);
    }
  };

  // Show loading state until page is ready
  if (!pageReady) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 mx-auto mb-4 border-4 border-pink-500 border-t-transparent rounded-full"></div>
          <p className="text-lg text-gray-600">
            Preparing subscription options...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white pt-16 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Foster Kitten Subscription Plans
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose a subscription plan to access Foster Kitten App
          </p>
          <div className="bg-blue-50 p-4 mt-4 rounded-lg border border-blue-200 inline-block">
            <p className="text-blue-800">
              <span className="font-bold">⚠️ Subscription Required:</span> You
              must subscribe to a plan to use the Foster Kitten App.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 rounded-lg border border-red-200 text-red-600 text-center">
            <p>{error}</p>
            <div className="mt-3">
              <button
                onClick={() => {
                  checkoutInProgress.current = false;
                  if (selectedPlanId) {
                    handleSubscribe(selectedPlanId);
                  }
                }}
                className="px-4 py-2 bg-pink-500 text-white rounded mr-2"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate("/home")}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded"
              >
                Return to Home
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200 text-center">
            <div className="animate-spin h-6 w-6 border-2 border-pink-500 border-t-transparent rounded-full inline-block mr-2"></div>
            <span className="text-blue-700">Preparing checkout session...</span>
          </div>
        )}

        {subscription && (
          <div className="mb-8 p-4 bg-pink-50 rounded-lg border border-pink-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Current Subscription
            </h3>
            <p className="text-gray-700">
              <span className="font-medium">Status:</span>{" "}
              <span
                className={`${
                  subscription.status === "active"
                    ? "text-green-600"
                    : "text-yellow-600"
                }`}
              >
                {subscription.status.charAt(0).toUpperCase() +
                  subscription.status.slice(1)}
              </span>
            </p>
            {subscription.currentPeriodEnd && (
              <p className="text-gray-700">
                <span className="font-medium">Renews:</span>{" "}
                {new Date(
                  subscription.currentPeriodEnd.seconds * 1000
                ).toLocaleDateString()}
              </p>
            )}
          </div>
        )}

        {!loading && <SubscriptionPlans onSubscribe={handleSubscribe} />}

        <div className="text-center mt-8">
          {subscription && subscription.status === "active" ? (
            <button
              onClick={() => navigate("/home")}
              className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded"
            >
              Go to Dashboard
            </button>
          ) : (
            <button
              onClick={() => navigate("/home")}
              className="text-pink-600 hover:text-pink-700"
            >
              Return to Home
            </button>
          )}
        </div>
        {/* Environment and Debug info */}
        <div className="mt-8 p-3 bg-gray-100 rounded text-xs">
          <p>Auth Status: {auth.currentUser ? "Logged in" : "Not logged in"}</p>
          {auth.currentUser && (
            <>
              <p>User ID: {auth.currentUser.uid}</p>
              <p>Email: {auth.currentUser.email}</p>
              <p>
                Email Verified: {auth.currentUser.emailVerified ? "Yes" : "No"}
              </p>
              <p>
                Subscription Status:{" "}
                {subscription
                  ? subscription.status || "Not set"
                  : "No subscription"}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;
