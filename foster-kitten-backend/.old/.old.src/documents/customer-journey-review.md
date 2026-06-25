# Foster Kitten App - Customer Journey Review Scope of Work

## Project Overviews

Foster Kitten is a React/TypeScript web application designed to help caregivers track and monitor the health of foster kittens. The application uses Firebase for authentication and data storage, and Stripe for subscription payments. The application requires users to subscribe for access.

This document outlines the key customer journeys in the application, identifies relevant files for each journey, and provides notes on potential issues and improvements. This provides a starting place for a thorough review and enhancement of the user experience.

## 1. Authentication Journey

### Description
The authentication journey encompasses user registration, login, email verification, and password recovery. This is the first touchpoint for new users and critical for user retention.

### Relevant Files

| File | Description |
|------|-------------|
| `Login.tsx` | Handles user login, including validation, error handling, and authentication state management |
| `SignUp.tsx` | Manages new user registration with email/password, including verification instructions |
| `ForgotPassword.tsx` | Facilitates password reset workflow for users who forget their login credentials |
| `AuthContext.tsx` | Context provider for authentication state management across the application |
| `CompactAuthTabs.tsx` | Compact version of auth UI for embedding in other pages |
| `AuthTabs.tsx` | Tab-based UI container for toggling between login and signup views |
| `ProtectedRoute.tsx` | Route wrapper that prevents unauthenticated users from accessing protected content |

### Potential Issues
1. Complex authentication state verification logic in Login.tsx may lead to inconsistent user experience.
2. Timeout mechanisms in login flow could cause users to get stuck in loading states.
3. Email verification workflow may require better handling in edge cases.
4. Error messaging could be more user-friendly when authentication fails.

### Improvement Opportunities
1. Streamline email verification flow to reduce friction during onboarding. Current email verification process is cumbersome (user provides email, goes to email, verifies link, goes back to login page etc.)
2. Implement social login options (Google, Apple) to simplify signup/login
3. Implement text to mobile device verification of ID if possible
3. Add clearer visual indicators for authentication state
4. Improve error recovery pathways when users encounter issues
5. Add remember-me functionality for returning users. Greet them by username if possible.
6. Currently, there is only one plan, which includes 1,000 entries. Preferably, there would be a tiered subscription system, with users able to purchase more total entries.

## 2. Subscription Management Journey

### Description
The subscription journey involves presenting subscription plans, processing payments through Stripe, managing subscription status, and allowing users to cancel subscriptions when needed.

### Relevant Files

| File | Description |
|------|-------------|
| `SubscriptionPlans.tsx` | Displays available subscription plans with features and pricing |
| `SubscriptionPage.tsx` | Main page for managing subscription status and selecting plans |
| `SubscriptionSuccess.tsx` | Success page after completing subscription payment |
| `SubscriptionRequiredRoute.tsx` | Route wrapper that prevents unsubscribed users from accessing premium features |
| `SubscriptionManagement.tsx` | Component for managing existing subscriptions, including cancellation |
| `SubscriptionStatusBadge.tsx` | UI component displaying subscription status in various areas of the app |
| `useSubscription.ts` | Hook for accessing subscription status throughout the app |
| `useSubscriptionStatus.ts` | Hook for checking subscription status via API |
| `checkout.js` (Firebase function) | Serverless function for creating Stripe checkout sessions |
| `webhook.js` (Firebase function) | Processes Stripe webhook events to update subscription status |

### Potential Issues
1. Subscription verification shows duplicate logic between client-side and server-side checks
2. Cancellation flow requires password re-authentication which can add friction
3. Webhook handling for subscription events could be more robust
4. Development mode vs. production mode handling creates complexity in testing. Maybe this is necessary. But my development environment is glitchy, and I do not have ability to maintain it and work on production.
5. Currently, when user cancels subscription, Firebase responds appropriately, removing personal information from User and preserving kitten records. However, subscription is NOT cancelled in Stripe
6. I have not confirmed that subscription works properly in Firebase and Stripe.

### Improvement Opportunities
1. Simplify subscription verification with a single source of truth
2. Add subscription upgrade/downgrade capabilities for eventual tiers
3. Implement better visual feedback during subscription processing
4. Create a subscription lifecycle email journey (welcome, renewal reminders, etc.)
5. Add analytics to track conversion rates and drop-off points in subscription flow
6. Resolve issue with subscription cancellation reaching Stripe

## 3. Account Management Journey

### Description
The account management journey allows users to manage their profile, update email and password, monitor usage quotas, and delete their account if needed.

### Relevant Files

| File | Description |
|------|-------------|
| `AccountManagementPage.tsx` | Main page containing all account management functionality |
| `EmailChangeSection.tsx` | Component for changing email address with validation |
| `PasswordChangeSection.tsx` | Component for changing password with validation |
| `AccountDeletionSection.tsx` | Component for account deletion workflow with confirmation |
| `QuotaDisplay.tsx` | Component displaying usage metrics and limits |
| `useAccountManagement.ts` | Hook containing account management business logic |
| `deleteUserAccount.js` (Firebase function) | Serverless function to handle account deletion |

### Potential Issues
1. Account deletion process has complex error handling with multiple retries. Includes legacy code related to my efforts to figure out what was happening and instead getting more lost
2. Quota display faces potential synchronization issues with cloud functions
3. Email change requires multi-step verification which may confuse users
4. Error messaging could be improved for better user guidance

### Improvement Opportunities
1. Streamline account deletion flow with clearer user feedback
2. Improve quota display accuracy and performance
3. Add ability to export user data before account deletion (GDPR compliance)
4. Implement user profile enhancement options (profile photo, notifications preferences)
5. Add account recovery options beyond email

## 4. Patient Record Management Journey

### Description
The core functionality of the application involves creating and managing kitten patient records, including tracking growth, stool data, and overall health monitoring.

### Relevant Files

| File | Description |
|------|-------------|
| `types.ts` | Defines TypeScript interfaces for patient records and entries |
| `App.tsx` (patient record router references) | Routing setup for patient record features |
| `PremiumFeatureGuard.tsx` | Component to restrict premium features based on subscription status |

### Potential Issues
1. Uncertainty about how quota limits apply to patient records. Quotas should apply to entries, which currently includes weight and stool entries. However, quota count should be based on entries rather than types of entries, so that if app is extended to include entries of the type "symptoms," these are also included in count
2. Photo upload is not currently an option. But when it becomes an option (Patient Profile Photo, Caregiver Profile Photo, Medical Photo), we also need a quote system on total photos (critical to controlling costs of storage)
3. Unclear handling of patient data during account deletion (anonymization vs. deletion). When user cancels subscription, User data should be anonymized and kitten data preserved under anonymous user. However, there may be legacy code floating about from when the model was to delete everything.

### Improvement Opportunities
1. Add batch operations for managing multiple patient records
3. Implement templates for common patient scenarios
4. Add export/import functionality for patient records
5. Create data backup/restoration options for users

## 5. Admin Journey

### Description
Admin users have special privileges for managing the application, including user management and potentially subscription overrides.

### Relevant Files

| File | Description |
|------|-------------|
| `useAdminInit.ts` | Hook for initializing admin status and permissions |
| `admin.js` (Firebase function) | Serverless functions for admin operations |
| References in AccountManagementPage.tsx | Conditional rendering of admin tools |

### Potential Issues
1. Limited admin functionality
2. Admin initialization relies on client-side code which could be a security concern
3. Unclear separation between regular user and admin capabilities

### Improvement Opportunities
1. Develop comprehensive admin dashboard for user management
2. Add analytics dashboard for monitoring application usage
3. Implement better role-based access control
4. Create audit logging for administrative actions
5. Add support tools for helping users with common issues

## Technical Considerations

### Cross-Cutting Concerns

1. **Error Handling**: Error handling across the application appears inconsistent and could be standardized.
2. **Loading States**: Loading indicators and transitions between states could be improved.
3. **Form Validation**: Validation approaches vary across different forms.
4. **Mobile Responsiveness**: Validation needed for how journeys perform on mobile devices.
5. **Accessibility**: Review needed for accessibility compliance across all journeys.

### Development Environment

1. **Firebase Integration**: The application heavily relies on Firebase Authentication, Firestore, and Cloud Functions.
2. **Stripe Integration**: Payment processing is handled through Stripe.
3. **React/TypeScript**: The application is built with React using TypeScript for type safety.

## Next Steps

1. Conduct a thorough review of each customer journey with actual user testing
2. Prioritize improvements based on impact to user experience and business goals. The highest priority is a working system: User can create account, choose subscription plan, login, cancel plan. From that core, we can enhance functionality and user experience.
3. Create detailed technical specifications for the highest priority improvements
4. Implement improvements with a focus on measuring impact
5. Establish ongoing monitoring of customer journey effectiveness

---

This scope of work provides a framework for analyzing and improving the key customer journeys in the Foster Kitten application. Software engineers should use this as a starting point and may need to explore additional files and functionality to gain a complete understanding of the application architecture and user flows.