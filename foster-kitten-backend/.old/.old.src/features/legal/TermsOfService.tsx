/**
 * File: TermsOfService.tsx
 * Path: src/features/legal
 */

// src/features/legal/TermsOfService.tsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LandingPageLogo from '@/components/logos/LandingPageLogo';

const TermsOfService: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-pink-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div 
            className="flex items-center space-x-3 cursor-pointer" 
            onClick={() => navigate('/')}
          >
            <div className="w-10 h-10">
              <LandingPageLogo />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Foster Kitten</h1>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="text-pink-600 hover:text-pink-700 font-medium px-4 py-2 rounded-md border border-pink-200 hover:border-pink-300 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white shadow-sm rounded-xl p-8 prose prose-pink max-w-none prose-headings:text-pink-700 prose-a:text-pink-600">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-pink-700 mb-2">Terms of Service</h1>
            <p className="text-gray-500"><strong>Effective Date: March 8, 2025</strong></p>
          </div>

          <div className="bg-pink-50 border-l-4 border-pink-400 p-4 mb-8 rounded">
            <p className="text-gray-700">
              Welcome to Foster Kitten. Please read these Terms of Service ("Terms") carefully as they contain important 
              information about your legal rights, remedies, and obligations. By accessing or using Foster Kitten, 
              you agree to comply with and be bound by these Terms.
            </p>
          </div>

          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">1. Acceptance of Terms</h2>
              <p className="mb-4">
                By creating an account, accessing, or using the Foster Kitten application ("Service"), you agree to be bound by 
                these Terms, our Privacy Policy, and all applicable laws and regulations. If you do not agree with any of these terms, 
                you are prohibited from using the Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">2. Description of Service</h2>
              <p className="mb-4">
                Foster Kitten is a software-as-a-service application designed to help caregivers track and monitor the health of 
                foster kittens through logging weight data, stool data, and other health metrics. The Service includes tools for 
                data visualization, health monitoring, and record-keeping.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">3. Account Registration</h2>
              <p className="mb-4">
                To use Foster Kitten, you must create an account. You agree to provide accurate, current, and complete information 
                during the registration process and to update such information to keep it accurate, current, and complete. You are 
                responsible for safeguarding your password and for all activities that occur under your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">4. Subscription and Payments</h2>
              <p className="mb-4">
                Foster Kitten is a subscription-based service. By subscribing, you agree to pay the applicable subscription fees. 
                All fees are non-refundable except as required by law or as explicitly stated in these Terms. Subscription fees 
                are charged at the beginning of each billing cycle. You can cancel your subscription at any time, and you will 
                maintain access to the Service until the end of your current billing period.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">5. Entry Limits</h2>
              <p className="mb-4">
                Your subscription includes a limit of 1,000 weight and stool entries combined. If you reach this limit, you 
                will need to delete existing entries before you can add new ones. We reserve the right to modify these limits 
                with reasonable notice.
              </p>
              
              <div className="bg-blue-50 p-4 rounded mb-4">
                <h3 className="text-lg font-medium text-blue-700 mb-2">Why Entry Limits</h3>
                <p className="mb-2">
                  Entry limits control costs, helping us keep the monthly price of Foster Kitten equal to about 1-2 12-ounce cups of black coffee ($3.00/mo). Foster Kitten's current audience is residential caregivers tending 5-10 kittens in 8-week cycles. If you are fostering larger numbers of kittens, please contact us about your needs. Our goal is to provide caregivers the tools they need at scale.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">6. User Conduct</h2>
              <p className="mb-2">
                You agree not to:
              </p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Use the Service for any illegal purpose or in violation of any applicable laws</li>
                <li>Attempt to gain unauthorized access to the Service or its related systems</li>
                <li>Interfere with or disrupt the integrity or performance of the Service</li>
                <li>Reproduce, duplicate, copy, sell, resell, or exploit any portion of the Service without express permission</li>
                <li>Upload or transmit viruses or other malicious code</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">7. Intellectual Property</h2>
              <p className="mb-4">
                Foster Kitten and its original content, features, and functionality are owned by Foster Kitten and are protected 
                by international copyright, trademark, patent, trade secret, and other intellectual property laws. You may not 
                modify, reproduce, distribute, create derivative works or adaptations of, publicly display or in any way exploit 
                the Service except as expressly authorized by Foster Kitten.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">8. Data Ownership and Usage</h2>
              <p className="mb-4">
                You retain all rights to the data you input into Foster Kitten. We do not claim ownership over the data you provide. 
                However, you grant us a license to use, copy, transmit, store, and back-up your information for the purposes of 
                providing the Service to you. We may use anonymized, aggregated data for research purposes to improve kitten health 
                outcomes, as described in our Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">9. Disclaimer of Warranties</h2>
              <p className="mb-4">
                The Service is provided "as is" and "as available" without warranties of any kind, either express or implied. 
                We do not warrant that the Service will be uninterrupted, timely, secure, or error-free. Foster Kitten is not a 
                substitute for veterinary care, and we are not responsible for health decisions you make based on data tracked 
                through our Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">10. Limitation of Liability</h2>
              <p className="mb-4">
                To the maximum extent permitted by law, Foster Kitten shall not be liable for any indirect, incidental, special, 
                consequential, or punitive damages resulting from your use of or inability to use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">11. Termination</h2>
              <p className="mb-4">
                We may terminate or suspend your account and access to the Service immediately, without prior notice or liability, 
                for any reason, including if you breach the Terms. Upon termination, your right to use the Service will cease 
                immediately.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">12. Changes to Terms</h2>
              <p className="mb-4">
                We reserve the right to modify these Terms at any time. We will provide notice of significant changes through 
                the Service or by sending you an email. Your continued use of the Service after such modifications constitutes 
                your acceptance of the revised Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">13. Governing Law</h2>
              <p className="mb-4">
                These Terms shall be governed by the laws of the state of California, without regard to its conflict of law provisions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">14. Contact Us</h2>
              <div className="bg-gray-50 p-4 rounded">
                <p className="mb-2">
                  If you have any questions about these Terms, please contact us at:
                </p>
                <p className="text-pink-600">hello@fosterkitten.com</p>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-pink-100 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p className="text-sm text-gray-500">© {new Date().getFullYear()} Foster Kitten. All rights reserved.</p>
            </div>
            <div className="flex space-x-6">
              <Link to="/terms" className="text-sm text-pink-600 hover:text-pink-700">
                Terms of Service
              </Link>
              <Link to="/privacy" className="text-sm text-pink-600 hover:text-pink-700">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TermsOfService;