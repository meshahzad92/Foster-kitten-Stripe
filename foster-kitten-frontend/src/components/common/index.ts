/**
 * File: index.ts
 * Path: src/components/common
 */

// src/components/common/index.ts
// Import and re-export components

// Layout components
//import AppContent from './layout/AppContent';
import BaseHeader from './layout/BaseHeader';
import ContentContainer from './layout/ContentContainer';
import DecorativeSprouts from './layout/DecorativeSprouts';
//import InteractiveSpace from './layout/InteractiveSpace';
import Logo from './layout/Logo';
import PageLayout from './layout/PageLayout';
import SafeArea from './layout/SafeArea';
//import StandardSection from './layout/StandardSection';
import TopHeader from './layout/TopHeader';

// UI components
import Alert from './ui/Alert';
import ContextualMessage from './ui/ContextualMessage';
import EmptyStateMessage from './ui/EmptyStateMessage';
import ErrorAlert from './ui/ErrorAlert';
//import LoadingSpinner from './ui/LoadingSpinner';
//import SaveButton from './ui/SaveButton';
import SaveStatus from './ui/SaveStatus';
//import SexSelector from './ui/SexSelector';
//import SimpleNotesPopup from './ui/SimpleNotesPopup';
//import SimpleNotification from './ui/SimpleNotification';

// Form components
import Dropdown from './forms/dropdown';
import FormField from './forms/FormField';
//import DatePicker from './forms/DatePicker';
//import CollapsibleSection from './forms/CollapsibleSection';
//import PatientSelector from './forms/PatientSelector';
//import PhotoUploadSection from './forms/PhotoUploadSection';
//import PatientDropdown from './forms/patient-selector/PatientDropdown';
import ToggleSwitch from './forms/patient-selector/ToggleSwitch';

// Button components
//import DeleteButton from './buttons/DeleteButton';

// Dialog components
import DeleteConfirmDialog from './dialogs/DeleteConfirmDialog';

// Re-export photo components (using existing index.ts)
export * from './photos';

// Notification components
import EmailVerificationBanner from './notifications/EmailVerificationBanner';

// Tutorial components
import TutorialButton from './tutorial/TutorialButton';
import TutorialContent from './tutorial/TutorialContent';
import TutorialMenu from './tutorial/TutorialMenu';

// Miscellaneous common components
import PatientStateDisplay from './components/PatientStateDisplay';
//import LogoSection from './components/LogoSection';
//import InfoDisplayComponents from './components/InfoDisplayComponents';
//import StandardPhotoSection from './components/StandardPhotoSection';

// Routes
import ProtectedRoute from './ProtectedRoute';
import SubscriptionRequiredRoute from './SubscriptionRequiredRoute';
import ErrorBoundary from './ErrorBoundary';

// Form hooks
import usePatientsList from './forms/patient-selector/usePatientsList';

// Re-export everything
export {
  // Layout
 // AppContent,
  BaseHeader,
  ContentContainer,
  DecorativeSprouts,
  //InteractiveSpace,
  Logo,
  PageLayout,
  SafeArea,
  //StandardSection,
  TopHeader,
  
  // UI
  Alert,
  ContextualMessage,
  EmptyStateMessage,
  ErrorAlert,
  //LoadingSpinner,
  //SaveButton,
  SaveStatus,
  //SexSelector,
  //SimpleNotesPopup,
  //SimpleNotification,
  
  // Forms
  Dropdown,
  FormField,
  //DatePicker,
  //CollapsibleSection,
 // PatientSelector,
  //PhotoUploadSection,
 // PatientDropdown,
  ToggleSwitch,
  usePatientsList,
  
  // Buttons
  //DeleteButton,
  
  // Dialogs
  DeleteConfirmDialog,
  
  // Notifications
  EmailVerificationBanner,
  
  // Tutorial
  TutorialButton,
  TutorialContent,
  TutorialMenu,
  
  // Misc components
  PatientStateDisplay,
  //LogoSection,
  //InfoDisplayComponents,
  //StandardPhotoSection,
  
  // Routes
  ProtectedRoute,
  SubscriptionRequiredRoute,
  ErrorBoundary
};

// Note: If certain files are using named exports, you'll need to adjust the imports accordingly
// For example: import { ComponentName } from './path/to/component';