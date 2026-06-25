/**
 * File: CompactAuthTabs.tsx
 * Path: src/features/auth/components
 */

// src/features/auth/components/CompactAuthTabs.tsx

// import React, { useState, useEffect } from 'react';
// import { useAuth } from "../context/AuthContext";
// import { useNavigate, useLocation } from 'react-router-dom';
// import { FirebaseError } from 'firebase/app';
// import { doc, getDoc } from 'firebase/firestore';
// import { db } from '@/config/firebase';
// import { auth } from '@/config/firebase';
// import type { AuthMode } from '../types';

// interface CompactAuthTabsProps {
//   defaultTab?: AuthMode;
//   // These props are missing in the original file but needed for TypeScript
//   onAuthSuccess?: () => void;
//   onTabChange?: (tab: AuthMode) => void;
// }

// const CompactAuthTabs: React.FC<CompactAuthTabsProps> = ({
//   defaultTab = 'login',
//   onAuthSuccess,
//   onTabChange
// }) => {
//   const [currentTab, setCurrentTab] = useState<AuthMode>(defaultTab);
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');
//   const [verificationSent, setVerificationSent] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const { login, signup, currentUser, sendVerificationEmail } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();

//   useEffect(() => {
//     setCurrentTab(defaultTab);
//     if (onTabChange) {
//       onTabChange(defaultTab);
//     }
//   }, [defaultTab, onTabChange]);

//   // Separate state to track if we've already processed login
//   const [loginProcessed, setLoginProcessed] = useState(false);

//   useEffect(() => {
//     // Only process once auth state is settled and we haven't already processed
//     if (currentUser && !loginProcessed) {
//       const checkUserStatus = async () => {
//         try {
//           // First reload the user to get the latest verification status
//           await auth.currentUser?.reload();

//           // Don't perform subscription check for users who haven't verified email
//           if (!currentUser.emailVerified) {
//             setError('Please verify your email before proceeding. Check your inbox for a verification link.');
//             setLoginProcessed(true);
//             return;
//           }

//           try {
//             // Check if user already has an active subscription
//             const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
//             const userData = userDoc.data();

//             // Only redirect after we've checked subscription status
//             setLoginProcessed(true);

//             if (userData?.subscription && userData.subscription.status === 'active') {
//               // User has active subscription - redirect to dashboard/home
//               console.log("User has active subscription - navigating to dashboard");
//               navigate((location.state as any)?.from?.pathname || '/home', { replace: true });
//             } else {
//               // User needs to subscribe - redirect to subscription page
//               console.log("User needs subscription - navigating to subscription page");
//               navigate('/subscription', {
//                 state: {
//                   returnTo: (location.state as any)?.from?.pathname || '/home',
//                   needSubscription: true
//                 },
//                 replace: true
//               });
//             }

//             // Call onAuthSuccess if provided
//             if (onAuthSuccess) {
//               onAuthSuccess();
//             }
//           } catch (error) {
//             console.error('Error checking subscription status:', error);
//             setLoginProcessed(true);

//             // On error, default to subscription page
//             navigate('/subscription', {
//               state: {
//                 returnTo: (location.state as any)?.from?.pathname || '/home',
//                 needSubscription: true
//               },
//               replace: true
//             });
//           }
//         } catch (error) {
//           console.error('Error during user verification:', error);
//           setLoginProcessed(true);
//           setError('Error verifying your account. Please try logging in again.');
//         }
//       };

//       checkUserStatus();
//     } else if (!currentUser) {
//       // Reset processed state when user logs out
//       setLoginProcessed(false);
//     }
//   }, [currentUser, navigate, location, loginProcessed, onAuthSuccess]);

//   // Handle tab change
//   const handleTabChange = (tab: AuthMode) => {
//     setCurrentTab(tab);
//     if (onTabChange) {
//       onTabChange(tab);
//     }
//   };

//   const handleResendVerification = async () => {
//     try {
//       setIsLoading(true);
//       const sent = await sendVerificationEmail();
//       if (sent) {
//         setVerificationSent(true);
//         setError('');
//         setSuccess('Verification email sent! Please check your inbox and spam folder.');
//       }
//     } catch (err) {
//       setError('Failed to send verification email. Please try again later.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       setError('');
//       setSuccess('');
//       setVerificationSent(false);
//       setIsLoading(true);

//       if (currentTab === 'login') {
//         await login(email, password);

//         // After login, immediately reload the user to get fresh verification status
//         if (auth.currentUser) {
//           await auth.currentUser.reload();

//           // If email is not verified, show error and don't proceed
//           if (!auth.currentUser.emailVerified) {
//             setError('Please verify your email before logging in. Check your inbox for a verification link.');
//             setIsLoading(false);
//             return;
//           }
//         }

//         // Navigation is handled by useEffect
//       } else {
//         // Sign up process
//         await signup(email, password);
//         setSuccess('Account created! Please check your email to verify your account before logging in.');
//         setTimeout(() => {
//           handleTabChange('login');
//           setSuccess('');
//         }, 3000);
//         setEmail('');
//         setPassword('');
//       }
//     } catch (error) {
//       if (error instanceof FirebaseError) {
//         // Handle specific Firebase errors
//         if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
//           setError('Invalid email or password. Please double-check your credentials or use the "Forgot Password" option to reset your password.');
//         } else if (error.code === 'auth/email-already-in-use') {
//           setError('This email is already in use. Please try a different email or log in.');
//         } else if (error.code === 'auth/weak-password') {
//           setError('Password is too weak. Please use a stronger password.');
//         } else if (error.code === 'auth/too-many-requests') {
//           setError('Too many attempts. Please try again later or reset your password.');
//         } else {
//           setError(error.message);
//         }
//       } else {
//         setError(error instanceof Error ? error.message : 'An error occurred');
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="w-[380px] bg-white rounded-xl shadow-lg p-6">
//       <div className="flex mb-6 border-b">
//         <button
//           onClick={() => handleTabChange('login')}
//           className={`flex-1 pb-3 text-center font-medium transition-colors
//             ${currentTab === 'login'
//               ? 'border-b-2 border-pink-500 text-pink-500'
//               : 'text-gray-500 hover:text-gray-700'}`}
//         >
//           Login
//         </button>
//         {/*
//         Sign up tab disabled - to restore sign-up functionality:
//         1. Uncomment this button
//         2. Uncomment the corresponding content in the form below
//         <button
//           onClick={() => handleTabChange('signup')}
//           className={`flex-1 pb-3 text-center font-medium transition-colors
//             ${currentTab === 'signup'
//               ? 'border-b-2 border-pink-500 text-pink-500'
//               : 'text-gray-500 hover:text-gray-700'}`}
//         >
//           Sign Up
//         </button>
//         */}
//       </div>

//       {error && (
//         <div className="text-sm text-red-600 mb-4 p-2 bg-red-50 rounded">
//           <p>{error}</p>
//           {currentUser && !currentUser.emailVerified && (
//             <button
//               onClick={handleResendVerification}
//               disabled={verificationSent || isLoading}
//               className="mt-2 text-blue-600 hover:text-blue-800 font-medium"
//             >
//               {verificationSent ? 'Verification email sent!' : 'Resend verification email'}
//             </button>
//           )}
//         </div>
//       )}

//       {success && (
//         <div className="text-sm text-green-600 mb-4 p-2 bg-green-50 rounded">
//           {success}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div>
//           <input
//             type="email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             placeholder="Email"
//             className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
//             required
//           />
//         </div>

//         <div>
//           <input
//             type="password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             placeholder="Password"
//             className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
//             required
//           />
//           {currentTab === 'login' && (
//             <div className="flex justify-end mt-1">
//               <button
//                 type="button"
//                 onClick={() => navigate('/forgot-password')}
//                 className="text-xs text-pink-500 hover:text-pink-600"
//               >
//                 Forgot Password?
//               </button>
//             </div>
//           )}
//         </div>

//         <button
//           type="submit"
//           disabled={isLoading}
//           className="w-full py-2 px-4 rounded-lg text-white font-medium transition-colors
//             bg-pink-500 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
//         >
//           {isLoading ? (
//             <>
//               <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
//                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
//                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//               </svg>
//               <span>{currentTab === 'login' ? 'Logging in...' : 'Signing up...'}</span>
//             </>
//           ) : (
//             currentTab === 'login' ? 'Log In' : 'Sign Up'
//           )}
//         </button>

//         <div className="text-center text-sm text-gray-500">
//           {/* Sign up option removed - replaced with contact info */}
//           <p>
//             Contact <a href="mailto:hello@fosterkitten.app" className="text-pink-500 hover:text-pink-600">hello@fosterkitten.app</a> for access.
//           </p>
//           {/*
//           Original sign-up/login toggle - to restore:
//           {currentTab === 'login' ? (
//             <button
//               type="button"
//               onClick={() => handleTabChange('signup')}
//               className="text-pink-500 hover:text-pink-600"
//             >
//               Need an account? Sign Up
//             </button>
//           ) : (
//             <button
//               type="button"
//               onClick={() => handleTabChange('login')}
//               className="text-pink-500 hover:text-pink-600"
//             >
//               Already have an account? Log In
//             </button>
//           )}
//           */}
//         </div>
//       </form>

//       {/* Debug info in development */}
//       {process.env.NODE_ENV === 'development' && currentUser && (
//         <div className="mt-4 p-2 bg-gray-100 rounded-lg text-xs text-gray-700">
//           <p>Debug: Email verified: {currentUser.emailVerified ? 'Yes' : 'No'}</p>
//           <button
//             onClick={async () => {
//               try {
//                 await auth.currentUser?.reload();
//                 setSuccess(`User reloaded. Verified: ${auth.currentUser?.emailVerified ? 'Yes' : 'No'}`);
//               } catch (e) {
//                 setError(`Reload failed: ${e instanceof Error ? e.message : 'Unknown error'}`);
//               }
//             }}
//             className="mt-1 text-blue-600 text-xs"
//           >
//             Force Reload User
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default CompactAuthTabs;