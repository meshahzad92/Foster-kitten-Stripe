import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LandingPageLogo from '@/components/logos/LandingPageLogo';
import ourStoryBanner from '@/assets/images/our-story.svg';

const OurStory: React.FC = () => {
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
                    {/* Banner Image */}
                    <div className="mb-8 flex justify-center -mt-4">
                        <img 
                            src={ourStoryBanner} 
                            alt="Our Story" 
                            className="w-full max-w-2xl h-auto"
                        />
                    </div>

                    {/* Story Content */}
                    <div className="space-y-6">
                    <p className="text-xl font-medium mb-6">Hello.</p>

                    <p className="mb-6">
                        We are a family of three in Portland, Oregon. Our daughter, Ora, like so many children, has a deep love for all living things. "My first bug friend," she says, "was a roly poly." Her favorite stories and shows are people helping animals.
                    </p>

                    <p className="mb-6">
                        When Ora was six, we signed up with the Oregon Humane Society as fosters. Our first litter of foster kittens arrived: five tiny souls, all severely sick with something called "calicivirus," a big word for an awful condition. They struggled to breathe.
                    </p>

                    <p className="mb-6">
                        We did everything we could to care for them. Slowly, they got better. Watching them heal, start to play, and discover the world was magical. They reminded us how much love and care can matter, and how much beauty there is in giving.
                    </p>

                    <p className="mb-6">
                        But we also realized how much there is to keep track of. One of the most important things you can do is weigh your kittens every day. Even a small change in weight can be the earliest sign that something is wrong—or that they're turning the corner and getting stronger. When you're caring for four or more kittens, it's a lot. We were scribbling in notebooks, trying to keep it all straight, and when it came time for a vet check, we'd be flipping through our notes looking for what we needed. Then we tried spreadsheets.
                    </p>

                    <p className="mb-6">
                        That's when I thought: What if there was an app for fosters? No more paper, no more spreadsheets. Just a simple tool on your phone.
                    </p>

                    <p className="mb-6">
                        I looked for an app like that and found . . .  nothing. It's no surprise—fosters are a small, passionate community, and building an app like this takes hundreds of hours. But I believed it could make a difference. So I built it.
                    </p>

                    <p className="mb-6">
                        That's how Foster Kitten began: as an app made by fosters, for fosters.
                    </p>

                    <p className="mb-6">
                        We're just getting started. Our goal is to keep improving: making the app faster, easier to use, and more helpful for fosters of all experience levels. We want to add features that shelters and fosters ask for (so tell us what you want). We want to create more educational content for fosters of all ages.
                    </p>

                    <p className="mb-6">
                        The world can feel overwhelming sometimes, but caring for a tiny, vulnerable creature is a reminder of what really matters. It is a labor of love, filled with joy and worry. I hope this app helps make that loving a bit easier.
                    </p>

                        <p className="mb-6 font-medium">
                            Thank you for everything you do.
                        </p>
                    </div>

                </div>

                {/* Call to Action - Outside the white container */}
                <section className="py-12 my-8 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl">
                    <div className="max-w-4xl mx-auto px-6 text-center">
                        <div className="flex flex-col items-center">
                            <button 
                                onClick={() => navigate('/auth?tab=signup')}
                                className="bg-pink-600 text-white px-8 py-3 rounded-full font-medium hover:bg-pink-700 transition-colors"
                            >
                                Start Using Foster Kitten Today
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-pink-100 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="mb-4 md:mb-0">
                            <p className="text-sm text-gray-500">© {new Date().getFullYear()} Foster Kitten. All rights reserved.</p>
                        </div>
                        <div className="flex space-x-6">
                            <Link to="/our-story" className="text-sm text-pink-600 hover:text-pink-700">
                                Our Story
                            </Link>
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

export default OurStory;