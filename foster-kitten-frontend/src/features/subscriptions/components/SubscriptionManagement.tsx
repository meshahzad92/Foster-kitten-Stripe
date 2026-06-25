/**
 * File: SubscriptionManagement.tsx
 * Path: src/features/subscriptions/components
 */

// src/features/subscriptions/components/SubscriptionManagement.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/config/firebase';
import { EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth, db } from '@/config/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import useSubscription from '../hooks/useSubscription';
import useSubscriptionStatus from '../hooks/useSubscriptionStatus';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Refresh } from '@mui/icons-material';
import { 
  Box, 
  Button, 
  Typography, 
  Divider, 
  Alert, 
  TextField,
  Paper,
  IconButton,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack
} from '@mui/material';
import { FiberManualRecord } from '@mui/icons-material';

const SubscriptionManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Use both hooks for transition period - eventually you can migrate fully to the API version
  const { status, currentPeriodEnd, planId } = useSubscription();
  const {
    isActive,
    status: apiStatus,
    planId: apiPlanId,
    currentPeriodEnd: apiCurrentPeriodEnd,
    loading: apiLoading,
    error: apiError,
    refetch: refreshStatus
  } = useSubscriptionStatus();

  const { currentUser } = useAuth();

  // Get plan name based on planId (use API version if available)
  const getPlanName = () => {
    const usePlanId = apiPlanId || planId;

    const plans: Record<string, string> = {
      'price_your_basic_price_id': 'Basic',
      'price_your_premium_price_id': 'Premium',
      // Add other plans as needed
    };

    return usePlanId ? plans[usePlanId] || 'Unknown Plan' : 'No Plan';
  };

  const [showDeactivateConfirm, setshowDeactivateConfirm] = useState(false);
  const [showCancelingSubscription, setShowCancelingSubscription] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // Maximum number of automatic retries
  const MAX_RETRIES = 2;

  const handleUserDeactivation = async () => {
    if (!currentUser?.email) {
      setError('You must be logged in to cancel your subscription');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // 1. Re-authenticate the user
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        deletePassword
      );

      await reauthenticateWithCredential(auth.currentUser!, credential);
      console.log("User re-authenticated successfully");

      // 2. Force refresh the auth token to ensure it's not expired
      const freshToken = await auth.currentUser!.getIdToken(true);
      console.log('Auth token refreshed successfully, length:', freshToken.length);

      // 3. Execute steps sequentially to ensure completion

      // 3a. First, explicitly cancel the subscription
      if (status === 'active' || apiStatus === 'active') {
        try {
          console.log("Step 1: Explicitly canceling active subscription");
          const cancelSubscription = httpsCallable(
            functions,
            'cancelSubscription',
            { timeout: 30000 }
          );

          const cancelResult = await cancelSubscription();
          console.log("Subscription cancellation result:", cancelResult.data);
        } catch (subscriptionError) {
          console.error("Error explicitly cancelling subscription:", subscriptionError);
          // Continue with next steps even if this fails
        }
      }

      // 3b. Then anonymize the user document instead of deleting it
      try {
        console.log("Step 2: Anonymizing user document");
        const userDocRef = doc(db, 'users', currentUser.uid);

        // Create anonymized data structure - replace personal info but keep metadata
        const anonymizedData = {
          // Remove personal identifiers
          email: 'anonymized@user.com',
          name: 'Anonymized User',
          photoUrl: null,

          // Add flags indicating this account has been deleted
          anonymized: true,
          accountDeleted: true,
          deletedAt: new Date().toISOString(),

          // Keep subscription data for record purposes but mark as canceled
          'subscription.status': 'canceled',
          'subscription.canceledAt': new Date().toISOString(),

          // Clear specific personal data fields
          phoneNumber: null,
          address: null,
          caregiverEmail: null,
        };

        await updateDoc(userDocRef, anonymizedData);
        console.log("Successfully anonymized user document");
      } catch (firestoreError) {
        console.error("Error anonymizing user document:", firestoreError);
        // Continue with next steps even if this fails
      }

      // 3c. Finally, delete the authentication record
      try {
        console.log("Step 3: Deleting user authentication record");
        const deleteUserAuth = httpsCallable(
          functions,
          'deleteUserAuth', // A hypothetical function that only deletes auth record
          { timeout: 30000 }
        );

        // Try with existing function first
        try {
          const deleteUserAccount = httpsCallable(
            functions,
            'deleteUserAccount',
            { timeout: 30000 }
          );

          const deleteResult = await deleteUserAccount();
          console.log("Account deletion result:", deleteResult.data);
        } catch (deleteError) {
          console.error("Error with standard deletion function:", deleteError);

          // Manual auth deletion as fallback
          try {
            console.log("Manual auth deletion fallback");
            await auth.currentUser!.delete();
            console.log("Successfully deleted auth record manually");
          } catch (authError) {
            console.error("Error manually deleting auth:", authError);
            throw authError;
          }
        }
      } catch (deleteError) {
        console.error("All auth deletion attempts failed:", deleteError);

        // Try the HTTP version as last resort
        try {
          console.log("Step 3 Last Resort: Using HTTP endpoint");
          const httpToken = await auth.currentUser!.getIdToken(true);

          const response = await fetch(
            `https://us-central1-foster-kitten-tracker.cloudfunctions.net/deleteUserAccountHttp`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${httpToken}`
              },
              signal: AbortSignal.timeout(30000)
            }
          );

          console.log(`HTTP response status: ${response.status}`);
          const responseText = await response.text();
          console.log("HTTP response:", responseText);
        } catch (httpError) {
          console.error("HTTP fallback also failed:", httpError);
          throw httpError; // Re-throw to show the error to user
        }
      }

      // Show success and navigate away
      handleSuccess();

    } catch (err: any) {
      console.error('Final error in cancellation process:', err);

      if (err.code === 'auth/wrong-password') {
        setError('Password is incorrect');
      } else if (err.code === 'auth/requires-recent-login') {
        setError('For security reasons, please log out and log back in before trying again.');
      } else {
        setError(`Failed to process your request: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  }

  const handleCancelSubscription = async () => {
    if (!currentUser?.email) {
      setError('You must be logged in to cancel your subscription');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // 1. Re-authenticate the user
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        deletePassword
      );

      await reauthenticateWithCredential(auth.currentUser!, credential);
      console.log("User re-authenticated successfully");

      // 2. Force refresh the auth token to ensure it's not expired
      const freshToken = await auth.currentUser!.getIdToken(true);
      console.log('Auth token refreshed successfully, length:', freshToken.length);

      // 3. Execute steps sequentially to ensure completion

      // 3a. First, explicitly cancel the subscription
      if (status === 'active' || apiStatus === 'active') {
        try {
          console.log("Step 1: Explicitly canceling active subscription");
          const cancelSubscription = httpsCallable(
            functions,
            'cancelSubscription',
            { timeout: 30000 }
          );

          const cancelResult = await cancelSubscription();
          console.log("Subscription cancellation result:", cancelResult.data);
        } catch (subscriptionError) {
          console.error("Error explicitly cancelling subscription:", subscriptionError);
          // Continue with next steps even if this fails
        }
      }

      // 3b. Then anonymize the user document instead of deleting it
      try {
        console.log("Step 2: update user document");
        const userDocRef = doc(db, 'users', currentUser.uid);

        // Create anonymized data structure - replace personal info but keep metadata
        const updateData = {
          // Keep subscription data for record purposes but mark as canceled
          'subscription.status': 'canceled',
          'subscription.canceledAt': new Date().toISOString(),
        };

        await updateDoc(userDocRef, updateData);
        console.log("Successfully updated user document");
      } catch (firestoreError) {
        console.error("Error updating user document:", firestoreError);
        // Continue with next steps even if this fails
      }

      // Show success and navigate away
      handleSuccess();

    } catch (err: any) {
      console.error('Final error in cancellation process:', err);

      if (err.code === 'auth/wrong-password') {
        setError('Password is incorrect');
      } else if (err.code === 'auth/requires-recent-login') {
        setError('For security reasons, please log out and log back in before trying again.');
      } else {
        setError(`Failed to process your request: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle successful cancellation and anonymization
  const handleSuccess = () => {
    setCancelSuccess(true);
    setshowDeactivateConfirm(false);
    setShowCancelingSubscription(false);

    // Force sign out
    auth.signOut().catch(e => console.error("Error signing out:", e));

    // Navigate to landing page after short delay
    setTimeout(() => {
      navigate('/');
    }, 5000);
  };

  // Handle upgrade button click
  const handleUpgrade = () => {
    navigate('/subscription');
  };

  // Format the next billing date (use API version if available)
  const formattedBillingDate = () => {
    const useCurrentPeriodEnd = apiCurrentPeriodEnd || currentPeriodEnd;

    if (!useCurrentPeriodEnd) return 'N/A';

    const date = new Date(
      typeof useCurrentPeriodEnd === 'object' && 'seconds' in useCurrentPeriodEnd
        ? (useCurrentPeriodEnd as { seconds: number }).seconds * 1000
        : useCurrentPeriodEnd
    );

    // Format as Month Day, Year
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Determine the final status to display (use API version if available)
  const finalStatus = apiLoading ? 'loading' : apiStatus || status;
  const finalIsActive = apiLoading ? false : isActive || (status === 'active');

  // Handle refresh button click
  const handleRefreshStatus = async () => {
    try {
      await refreshStatus();
    } catch (err) {
      console.error("Error refreshing subscription status:", err);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2, mb: 3 }}>
        <Typography variant="h4" component="h2" sx={{ fontWeight: 600, color: 'text.primary' }}>
          Subscription Management
        </Typography>

        {/* Add refresh button */}
        <Button
          onClick={handleRefreshStatus}
          disabled={apiLoading}
          size="small"
          startIcon={apiLoading ? (
            <CircularProgress size={12} />
          ) : (
            <Refresh sx={{ fontSize: 12 }} />
          )}
          sx={{ 
            fontSize: '0.75rem',
            color: 'text.secondary',
            '&:hover': {
              color: 'text.primary'
            }
          }}
        >
          Refresh
        </Button>
      </Box>
      <Divider sx={{ mb: 3 }} />
      
      <Box sx={{ mt: 2 }}>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {apiError && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          action={
            <Button 
              size="small" 
              onClick={handleRefreshStatus}
              sx={{ color: 'error.main' }}
            >
              Try again
            </Button>
          }
        >
          Error checking subscription status: {apiError}
        </Alert>
      )}

      {cancelSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body1" sx={{ fontWeight: 500, mb: 1 }}>
            Your subscription has been canceled and your account has been deactivated.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>
            You will be redirected to the home page momentarily. Thank you for using Foster Kitten.
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Note: Your kitten data has been anonymized and preserved for research purposes.
          </Typography>
        </Alert>
      )}

      {apiLoading ? (
        <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress size={20} sx={{ color: 'primary.main', mr: 2 }} />
          <Typography variant="body2" color="text.secondary">
            Checking subscription status...
          </Typography>
        </Box>
      ) : (
        <Stack spacing={3} sx={{ mb: 4 }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Current Plan
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
              {getPlanName() === 'No Plan' ? 'Free Trial' : getPlanName()}
            </Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Status
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                fontWeight: 500,
                color: finalStatus === 'active' ? 'success.main' : 
                       finalStatus === 'canceled' ? 'error.main' : 'info.main'
              }}
            >
              {finalStatus === 'canceled' ? 'Canceled' : finalStatus ? finalStatus.charAt(0).toUpperCase() + finalStatus.slice(1) : 'Free Trial'}
            </Typography>
          </Box>

          {(apiCurrentPeriodEnd || currentPeriodEnd) && (
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {finalStatus === 'canceled' ? 'Access Until' : 'Next Billing Date'}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                {formattedBillingDate()}
              </Typography>
            </Box>
          )}
        </Stack>
      )}

      {/* Action buttons */}
      {!showCancelingSubscription && !showDeactivateConfirm && !cancelSuccess && (
        <Stack spacing={2}>
          {finalIsActive && (
            <>
              <Button
                onClick={() => setShowCancelingSubscription(true)}
                disabled={loading || apiLoading}
                variant="outlined"
                color="error"
                fullWidth
                sx={{
                  py: 1.5,
                  backgroundColor: 'error.light + "08"', // 8% opacity
                  '&:hover': {
                    backgroundColor: 'error.light + "12"' // 12% opacity
                  }
                }}
              >
                Cancel Subscription
              </Button>
              <Button
                onClick={() => setshowDeactivateConfirm(true)}
                disabled={loading || apiLoading}
                variant="outlined"
                color="error"
                fullWidth
                sx={{
                  py: 1.5,
                  backgroundColor: 'error.light + "08"', // 8% opacity
                  '&:hover': {
                    backgroundColor: 'error.light + "12"' // 12% opacity
                  }
                }}
              >
                Cancel Subscription & Deactivate Account
              </Button>
            </>
          )}
          {!isActive && !loading && !apiLoading && (
            <Button
              onClick={handleUpgrade}
              disabled={loading || apiLoading}
              variant="contained"
              color="primary"
              fullWidth
              sx={{ py: 1.5 }}
            >
              Subscribe to a Plan
            </Button>
          )}
        </Stack>
      )}

      {showCancelingSubscription && (
        <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 3, mt: 3 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              bgcolor: 'warning.light + "12"', // 12% opacity
              border: 1, 
              borderColor: 'warning.light',
              p: 3,
              mb: 3
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 500, mb: 2, color: 'text.primary' }}>
              Are you sure you want to cancel?
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              By canceling, the following will happen:
            </Typography>
            <List dense sx={{ mb: 2 }}>
              <ListItem sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <FiberManualRecord sx={{ fontSize: 8, color: 'text.secondary' }} />
                </ListItemIcon>
                <ListItemText 
                  primary="Your subscription with Stripe will be canceled"
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
              <ListItem sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <FiberManualRecord sx={{ fontSize: 8, color: 'text.secondary' }} />
                </ListItemIcon>
                <ListItemText 
                  primary="You will still have access to your account"
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
              <ListItem sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <FiberManualRecord sx={{ fontSize: 8, color: 'text.secondary' }} />
                </ListItemIcon>
                <ListItemText 
                  primary="You will not be able to add or update any patients"
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
            </List>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, fontWeight: 500 }}>
              You can re-subscribe at any point.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" component="label" htmlFor="password" sx={{ display: 'block', fontWeight: 500, color: 'text.primary', mb: 1 }}>
                Please enter your password to confirm
              </Typography>
              <TextField
                type="password"
                id="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                fullWidth
                size="small"
                placeholder="Your password"
                variant="outlined"
              />
            </Box>

            <Stack direction="row" spacing={2}>
              <Button
                onClick={handleCancelSubscription}
                disabled={loading || !deletePassword}
                variant="contained"
                color="error"
                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
                sx={{ flex: 1 }}
              >
                {loading ? (
                  retryCount > 0 ? `Retrying (${retryCount}/${MAX_RETRIES})...` : 'Processing...'
                ) : (
                  'Cancel Subscription'
                )}
              </Button>
              <Button
                onClick={() => {
                  setShowCancelingSubscription(false);
                  setDeletePassword('');
                  setError(null);
                }}
                disabled={loading}
                variant="outlined"
                color="inherit"
                sx={{ flex: 1 }}
              >
                Keep My Account
              </Button>
            </Stack>
          </Paper>
        </Box>
      )}

      {showDeactivateConfirm && !cancelSuccess && (
        <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 3, mt: 3 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              bgcolor: 'warning.light + "12"', // 12% opacity
              border: 1, 
              borderColor: 'warning.light',
              p: 3,
              mb: 3
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 500, mb: 2, color: 'text.primary' }}>
              Are you sure you want to cancel?
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              By canceling, the following will happen:
            </Typography>
            <List dense sx={{ mb: 2 }}>
              <ListItem sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <FiberManualRecord sx={{ fontSize: 8, color: 'text.secondary' }} />
                </ListItemIcon>
                <ListItemText 
                  primary="Your subscription with Stripe will be canceled"
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
              <ListItem sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <FiberManualRecord sx={{ fontSize: 8, color: 'text.secondary' }} />
                </ListItemIcon>
                <ListItemText 
                  primary="Your account access will be deactivated"
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
              <ListItem sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <FiberManualRecord sx={{ fontSize: 8, color: 'text.secondary' }} />
                </ListItemIcon>
                <ListItemText 
                  primary="Your personal information will be anonymized"
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
              <ListItem sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <FiberManualRecord sx={{ fontSize: 8, color: 'text.secondary' }} />
                </ListItemIcon>
                <ListItemText 
                  primary="Your kitten data will be preserved for research purposes"
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
            </List>
            <Typography variant="body2" sx={{ color: 'error.main', mb: 3, fontWeight: 500 }}>
              This action cannot be undone.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" component="label" htmlFor="password" sx={{ display: 'block', fontWeight: 500, color: 'text.primary', mb: 1 }}>
                Please enter your password to confirm
              </Typography>
              <TextField
                type="password"
                id="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                fullWidth
                size="small"
                placeholder="Your password"
                variant="outlined"
              />
            </Box>

            <Stack direction="row" spacing={2}>
              <Button
                onClick={handleUserDeactivation}
                disabled={loading || !deletePassword}
                variant="contained"
                color="error"
                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
                sx={{ flex: 1 }}
              >
                {loading ? (
                  retryCount > 0 ? `Retrying (${retryCount}/${MAX_RETRIES})...` : 'Processing...'
                ) : (
                  'Cancel Subscription & Deactivate Account'
                )}
              </Button>
              <Button
                onClick={() => {
                  setshowDeactivateConfirm(false);
                  setDeletePassword('');
                  setError(null);
                }}
                disabled={loading}
                variant="outlined"
                color="inherit"
                sx={{ flex: 1 }}
              >
                Keep My Account
              </Button>
            </Stack>
          </Paper>
        </Box>
      )}
      </Box>
    </Box>
  );
};

export default SubscriptionManagement;