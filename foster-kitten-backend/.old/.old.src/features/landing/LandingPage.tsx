/**
 * File: LandingPage.tsx
 * Path: src/features/landing
 */

// src/features/landing/LandingPage.tsx
import React, { lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Lazy load logo component
const LandingPageLogo = lazy(() => import('@/components/logos/LandingPageLogo'));

// Simple placeholder while the logo loads
const LogoPlaceholder = () => (
  <div className="w-56 h-56 flex items-center justify-center bg-gray-100 rounded-lg animate-pulse">
    <div className="text-lg text-gray-500">Loading...</div>
  </div>
);

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
            {/* Development Notice Banner with safe area padding */}
            <div className="bg-purple-100 border-b border-purple-200 pt-safe">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex items-center justify-center text-center">
                        <p className="text-purple-800">
                            <span className="font-medium">Foster Kitten is currently in development.</span> Contact us at{' '}
                            <a href="mailto:hello@fosterkitten.app" className="underline font-medium hover:text-purple-900 transition-colors">
                                hello@fosterkitten.app
                            </a>{' '}
                            for free access during testing.
                        </p>
                    </div>
                </div>
            </div>
            
            {/* Header with Login Button */}
            <header className="w-full">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-end items-center">
                    <div className="flex items-center">
                        <span className="text-gray-600 mr-3">Have an account already?</span>
                        <button 
                            onClick={() => navigate('/auth?tab=login')}
                            className="text-pink-600 hover:text-pink-700 font-medium px-4 py-2 rounded-md border border-pink-200 hover:border-pink-300 transition-colors"
                        >
                            Login
                        </button>
                    </div>
                </div>
            </header>
            
            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Hero Section with Integrated Logo */}
                <div className="pt-12 sm:pt-16 pb-16">
                    <div className="max-w-4xl mx-auto text-center">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-56 h-56">
                                <Suspense fallback={<LogoPlaceholder />}>
                                    <LandingPageLogo />
                                </Suspense>
                            </div>
                            <h1 className="text-5xl font-bold text-gray-900 leading-tight font-nunito">
                                Foster Kitten
                            </h1>
                            <div className="text-left w-full max-w-2xl">
                                <p className="text-xl text-gray-600 mt-4">
                                    Foster Kitten helps caregivers monitor and respond to the needs of foster kittens.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Key Features Section */}
                <section id="features" className="py-8">
                    <div className="grid md:grid-cols-2 gap-8 mb-12">
                        {[
                            {
                                title: "Health Tracking",
                                description: "Quickly enter weight and stool data. Foster Kitten color-codes your entries to indicate positive or concerning trends against veterinary standards."
                            },
                            {
                                title: "Health Alerts",
                                description: "Based on data you enter, Foster Kitten provides timely notifications when measurements fall outside healthy ranges. Foster Kitten monitors weight and stool patterns to catch potential health issues early. Custom alerts adapt to each kitten's age and development stage."
                            },
                            {
                                title: "Data Visualization",
                                description: "Enter data daily. Foster Kitten generates data visualizations that surface trends and improve communications with veterinarians and rescue organizations."
                            },
                            {
                                title: "Reliability",
                                description: "Foster Kitten compares your data against reliable sources, drawing on the experience and knowledge of reputable organizations like the American Society for the Prevention of Cruelty to Animals (APSCA)."
                            },
                            {
                                title: "Privacy",
                                description: "Foster Kitten does not share your personal data with anyone. Anonymized kitten data may be shared with researchers working to improve outcomes for foster kittens."
                            },
                            {
                                title: "Security",
                                description: "Foster Kitten uses Google Firebase to provide maximum data security."
                            },
                            {
                                title: "Global Availability",
                                description: "Foster Kitten uses Firebase edge servers to provide caregivers the highest-speed access to their data from anywhere in the world."
                            }
                        ].map((feature, index) => (
                            <div key={index} className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-purple-200">
                                <div className="mb-3">
                                    <h3 className="text-xl font-semibold text-purple-700">
                                        {feature.title}
                                    </h3>
                                </div>
                                <p className="text-gray-600 font-inter">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </section>
                
                {/* Call to Action */}
                <section className="py-12 my-8 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl">
                    <div className="max-w-4xl mx-auto px-6 text-center">
                        <p className="text-lg text-gray-700 mb-8">
                            With quick data entry, intelligent analysis, early warning indicators, and data visualization, 
                            Foster Kitten helps you provide the best care possible and keep detailed records for your veterinarians and rescue organizations.
                        </p>
                        <div className="flex flex-col items-center space-y-4">
                            <a 
                                href="mailto:hello@fosterkitten.app?subject=Foster%20Kitten%20Early%20Access%20Request&body=I'm%20interested%20in%20early%20access%20to%20Foster%20Kitten!"
                                className="bg-pink-600 text-white px-8 py-3 rounded-full font-medium hover:bg-pink-700 transition-colors"
                            >
                                Request Early Access
                            </a>
                            <p className="text-purple-700 font-medium">
                                <span className="italic">Currently in development.</span> 
                                <span className="ml-1">
                                    For existing users, <a href="/auth" className="underline hover:text-purple-800 transition-colors">login here</a>.
                                </span>
                            </p>
                        </div>
                    </div>
                </section>
            </main>
            
            {/* Footer with Terms and Privacy */}
            <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-8 border-t border-gray-200">
                <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-4 md:mb-0">
                        <p className="text-sm text-gray-500">© {new Date().getFullYear()} Foster Kitten. All rights reserved.</p>
                    </div>
                    <div className="flex space-x-6">
                        <Link to="/terms" className="text-sm text-gray-500 hover:text-gray-700">
                            Terms of Service
                        </Link>
                        <Link to="/privacy" className="text-sm text-gray-500 hover:text-gray-700">
                            Privacy Policy
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;