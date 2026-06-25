/**
 * File: PrivacyPolicy.tsx
 * Path: src/features/legal
 */

// src/features/legal/PrivacyPolicy.tsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LandingPageLogo from '@/components/logos/LandingPageLogo';

const PrivacyPolicy: React.FC = () => {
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
            <h1 className="text-4xl font-bold text-pink-700 mb-2">Privacy Policy</h1>
            <p className="text-gray-500"><strong>Effective Date: March 8, 2025</strong></p>
          </div>

          <div className="bg-pink-50 border-l-4 border-pink-400 p-4 mb-8 rounded">
            <p className="text-gray-700">
              Foster Kitten ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how 
              we collect, use, disclose, and safeguard your information when you use our Foster Kitten application ("Application").
            </p>
          </div>

          <p className="mb-6">
            Please read this Privacy Policy carefully. By accessing or using the Application, you acknowledge that you have 
            read, understood, and agree to be bound by the terms of this Privacy Policy. If you do not agree with our policies 
            and practices, please do not use our Application.
          </p>

          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">1. Information We Collect</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">1.1 Personal Information</h3>
                  <p className="mb-2">
                    We may collect personal information that you provide directly to us when you:
                  </p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Create an account (email address, password)</li>
                    <li>Update your user profile (name, profile picture)</li>
                    <li>Contact our support team</li>
                    <li>Subscribe to our service</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">1.2 Kitten Health Data</h3>
                  <p className="mb-2">
                    Our Application collects health data about foster kittens that you input, including:
                  </p>
                  <div className="bg-blue-50 p-3 rounded-md">
                    <ul className="list-disc pl-6 space-y-1">
                      <li>Weight measurements</li>
                      <li>Stool consistency and characteristics</li>
                      <li>Other health indicators and notes</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">1.3 Payment Information</h3>
                  <p>
                    When you subscribe to our service, your payment information is processed by our third-party payment processor, 
                    Stripe. We do not store your full credit card details on our servers.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">1.4 Usage Information</h3>
                  <p className="mb-2">
                    We may automatically collect certain information about how you access and use the Application, including:
                  </p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Log data (IP address, browser type, pages visited)</li>
                    <li>Device information (hardware model, operating system)</li>
                    <li>Usage patterns and feature interactions</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">2. How We Use Your Information</h2>
              
              <p className="mb-3">We may use the information we collect for various purposes, including to:</p>

              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Provide, maintain, and improve our Application</li>
                <li>Process subscription payments</li>
                <li>Send you technical notices, updates, and administrative messages</li>
                <li>Respond to your comments, questions, and customer service requests</li>
                <li>Monitor and analyze usage trends</li>
                <li>Protect against, identify, and prevent fraud and other illegal activity</li>
              </ul>

              <div className="mt-4">
                <h3 className="text-xl font-medium text-pink-600 mb-2">2.1 Research and Development</h3>
                <div className="bg-gray-50 p-4 rounded-md">
                  <p>
                    We may use anonymized and aggregated kitten health data for research purposes to improve outcomes for foster 
                    kittens. This data does not include any personal information that could identify you or specific animals in your care.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">3. How We Share Your Information</h2>
              
              <p className="mb-4">
                We do not sell or rent your personal information to third parties. We may share your information in the following 
                circumstances:
              </p>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">3.1 Service Providers</h3>
                  <p>
                    We may share your information with third-party vendors, service providers, and contractors who perform services 
                    for us, such as payment processing, data analytics, email delivery, and cloud hosting services.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">3.2 Research Partners</h3>
                  <p>
                    We may share anonymized, aggregated kitten health data with veterinary and animal welfare research partners to 
                    advance understanding of kitten health and development. This shared data does not include any personally 
                    identifiable information.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">3.3 Legal Requirements</h3>
                  <p>
                    We may disclose your information if required to do so by law or in response to valid requests by public authorities 
                    (e.g., a court or government agency).
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-medium text-pink-600 mb-2">3.4 Business Transfers</h3>
                  <p>
                    If we are involved in a merger, acquisition, or sale of all or a portion of our assets, your information may be 
                    transferred as part of that transaction.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">4. Data Security</h2>
              
              <div className="space-y-4">
                <p>
                  Foster Kitten uses Google Firebase, an enterprise-grade cloud platform, to implement robust security measures for your data:
                </p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-md">
                    <h4 className="font-semibold text-blue-700 mb-2">Infrastructure Security</h4>
                    <ul className="list-disc pl-5 space-y-1 text-gray-700">
                      <li>Secure data storage with automatic encryption at rest</li>
                      <li>TLS encryption for all data in transit</li>
                      <li>Google Cloud's globally distributed infrastructure</li>
                      <li>Automatic backups and disaster recovery</li>
                    </ul>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-md">
                    <h4 className="font-semibold text-green-700 mb-2">Authentication &amp; Access</h4>
                    <ul className="list-disc pl-5 space-y-1 text-gray-700">
                      <li>Multi-factor authentication options</li>
                      <li>Secure password hashing and storage</li>
                      <li>Granular permissions and access controls</li>
                      <li>Automated security monitoring</li>
                    </ul>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-md">
                  <p className="mb-0">
                    Despite these measures, no method of transmission over the Internet or electronic storage is 100% secure. 
                    While we strive to protect your personal information using commercially acceptable means and industry 
                    best practices, we cannot guarantee its absolute security.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">5. Data Retention</h2>
              
              <p>
                We will retain your personal information for as long as necessary to fulfill the purposes outlined in this Privacy 
                Policy, unless a longer retention period is required or permitted by law. We will retain and use your information 
                as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">6. Your Rights and Choices</h2>
              
              <p className="mb-3">
                Depending on your location, you may have certain rights regarding your personal information, including:
              </p>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="bg-pink-50 p-3 rounded-md">
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Access and update your personal information</li>
                    <li>Request deletion of your personal information</li>
                    <li>Object to processing of your personal information</li>
                  </ul>
                </div>
                <div className="bg-pink-50 p-3 rounded-md">
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Data portability</li>
                    <li>Withdraw consent (where processing is based on consent)</li>
                  </ul>
                </div>
              </div>

              <p>
                To exercise any of these rights, please contact us at <span className="text-pink-600">privacy@fosterkitten.com</span>.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">7. Children's Privacy</h2>
              
              <p className="mb-4">
                Foster Kitten is for all ages, and we recognize that children are among the best caregivers of foster kittens. We collect only essential information required for authentication 
                and security purposes. Additional personal information is entirely optional.
              </p>

              <div className="bg-blue-50 p-4 rounded-md mb-4">
                <h3 className="text-lg font-medium text-blue-700 mb-2">Optional Profile Information</h3>
                <p className="mb-2">
                  In the Profile Section, caregivers may optionally provide:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Name</li>
                  <li>Age</li>
                  <li>Location</li>
                </ul>
              </div>

              <p className="mb-4">
                Foster Kitten encourages parents to exercise their values and discretion when disclosing a child's 
                information to any third party, including our Application.
              </p>

              <p className="mb-4">
                Foster Kitten may use provided age and location data to better understand and serve our caregivers. For example:
              </p>
              
              <ul className="list-disc pl-6 space-y-2 mb-4">
                <li>Making the application interface more child-friendly if we observe a number of child users</li>
                <li>Including a "Local Resources" page based on information about user locations</li>
              </ul>

              <p>
                If you are a parent or guardian and have concerns about your child's personal information, 
                please contact us at <span className="text-pink-600">hello@fosterkitten.app</span>.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">8. Changes to This Privacy Policy</h2>
              
              <p>
                We may update this Privacy Policy from time to time to reflect changes in our practices or for other operational, 
                legal, or regulatory reasons. We will notify you of any material changes by posting the updated Privacy Policy 
                on this page with a new "Effective Date" at the top.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">9. International Data Transfers</h2>
              
              <p className="mb-4">
                Your information may be transferred to, and processed in, countries other than the country in which you reside. 
                These countries may have data protection laws that are different from those in your country. By using our 
                Application, you consent to this transfer, storing, and processing.
              </p>
              
              <div className="bg-blue-50 p-4 rounded-md">
                <h3 className="text-lg font-medium text-blue-700 mb-2">Why We Transfer Data Internationally</h3>
                <p className="mb-2">
                  Foster Kitten uses Google Firebase, a cloud platform with a globally distributed infrastructure, to store and process your data securely and efficiently. This means:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Your data may be stored in Google's data centers located in different countries</li>
                  <li>This global infrastructure provides enhanced performance, reliability, and security</li>
                  <li>All data transfers occur with appropriate security measures and encryption</li>
                  <li>Google maintains compliance with international data protection standards</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-pink-700 border-b border-pink-100 pb-2 mb-4">10. Contact Us</h2>
              
              <div className="bg-gray-50 p-5 rounded-lg">
                <p className="mb-3">
                  If you have any questions about this Privacy Policy or our privacy practices, please contact us at:
                </p>
                
                <div className="text-pink-600">
                  <p>Email: hello@fosterkitten.com</p>
                  <p>Foster Kitten</p>
                  <p>Portland, OR</p>
                  <p>United States</p>
                </div>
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

export default PrivacyPolicy;