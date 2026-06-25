/**
 * File: LandingPage.tsx
 * Path: src/features/landing
 */

// src/features/landing/LandingPage.tsx
import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Box, Button, Typography, Container, Grid, Paper } from '@mui/material';

// Import components
import LandingHeader from './components/LandingHeader';
import FeatureCard, { Feature } from './components/FeatureCard';
import HeroSection from './components/HeroSection';

const LandingPage = () => {
    const navigate = useNavigate();
    const [isScrolled, setIsScrolled] = useState(false);
    const [visibleCards, setVisibleCards] = useState<Set<string>>(new Set());
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

    // Handle scroll for header glassmorphism
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Intersection Observer for fade-in animations
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setVisibleCards((prev) => new Set(prev).add(entry.target.id));
                    }
                });
            },
            { threshold: 0.1 }
        );

        cardRefs.current.forEach((ref) => {
            if (ref) observer.observe(ref);
        });

        return () => {
            cardRefs.current.forEach((ref) => {
                if (ref) observer.unobserve(ref);
            });
        };
    }, []);

    const features: Feature[] = [
        {
            id: 'health-tracking',
            title: 'Health Tracking',
            description: 'Enter weight, stool, and other health data. Foster Kitten timestamps, stores, and color-codes it. Enter data on a phone with one hand, because we know you have a kitten in the other. Keep your kitten data in one place and access it from anywhere on any device with a browser and a connection.'
        },
        {
            id: 'smart-notifications',
            title: 'Smart Notifications',
            description: 'Receive timely notifications when measurements fall outside of healthy ranges. Using veterinarian and shelter standards, Foster Kitten monitors weight, stool, and other health patterns to catch potential health issues early.'
        },
        {
            id: 'data-visualization',
            title: 'Data Visualization',
            description: 'Enter kitten data and let Foster Kitten generate charts that help you see patterns and trends. Elevate your awareness and share information with your veterinarian and rescue organization that is precise, comprehensive, and visualized.'
        },
        {
            id: 'speed',
            title: 'Speed',
            description: 'Reducing clicks and optimizing code, Foster Kitten makes sure that your path from intention to completion is frictionless. When seconds matter, your app should keep up with your care.'
        },
        {
            id: 'reliability',
            title: 'Reliability',
            description: 'Foster Kitten compares your data against reliable sources, drawing on the experience and knowledge of reputable organizations like the American Society for the Prevention of Cruelty to Animals (ASPCA).'
        },
        {
            id: 'privacy-security',
            title: 'Privacy & Security',
            description: 'Foster Kitten does not share your data, except for anonymized kitten data with researchers working to improve outcomes for kittens. Foster Kitten stores your data in Google Firebase for maximum data security.'
        }
    ];

    return (
        <Box 
            sx={{ 
                minHeight: '100vh',
                background: 'linear-gradient(to bottom, #fdf2f8, #ffffff)',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Subtle paw print pattern background */}
            <Box 
                sx={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0.02,
                    pointerEvents: 'none',
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundSize: '60px 60px'
                }}
            />
            
            {/* Header with Login Button - Glassmorphism on scroll */}
            <LandingHeader isScrolled={isScrolled} />
            
            {/* Main Content */}
            <Container component="main" maxWidth="xl" sx={{ px: { xs: 2, sm: 3, lg: 4 } }}>
                {/* Hero Section with Integrated Logo */}
                <HeroSection />

                {/* Key Features Section */}
                <Box component="section" id="features" sx={{ py: 4 }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, mb: 6 }}>
                        {features.map((feature, index) => (
                            <FeatureCard
                                key={feature.id}
                                ref={(el) => {
                                    if (cardRefs.current) {
                                        cardRefs.current[index] = el;
                                    }
                                }}
                                feature={feature}
                                isVisible={visibleCards.has(feature.id)}
                                index={index}
                            />
                        ))}
                    </Box>
                </Box>

                {/* Call to Action */}
                <Paper 
                    component="section" 
                    elevation={0}
                    sx={{ 
                        py: 6, 
                        my: 4, 
                        background: 'linear-gradient(to right, #fdf2f8, #faf5ff)',
                        borderRadius: 3,
                        textAlign: 'center'
                    }}
                >
                    <Container maxWidth="md" sx={{ px: 3 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Button 
                                onClick={() => navigate('/auth?tab=signup')}
                                variant="contained"
                                size="large"
                                sx={{
                                    bgcolor: '#db2777',
                                    color: 'white',
                                    px: 4,
                                    py: 1.5,
                                    borderRadius: '50px',
                                    fontWeight: 500,
                                    fontSize: '1rem',
                                    '&:hover': {
                                        bgcolor: '#be185d'
                                    }
                                }}
                            >
                                Start Using Foster Kitten Today
                            </Button>
                        </Box>
                    </Container>
                </Paper>

                {/* Pricing Information Section */}
                <Box component="section" sx={{ py: 4 }}>
                    <Paper 
                        elevation={0}
                        sx={{ 
                            p: { xs: 3, sm: 4, md: 5 },
                            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                            borderRadius: 3,
                            border: '1px solid #fbbf24',
                            maxWidth: '800px',
                            mx: 'auto'
                        }}
                    >
                        <Box sx={{ textAlign: 'center' }}>
                            <Typography 
                                variant="h4" 
                                sx={{ 
                                    fontWeight: 600, 
                                    color: '#92400e',
                                    mb: 2,
                                    fontSize: { xs: '1.75rem', sm: '2rem', md: '2.125rem' }
                                }}
                            >
                                Simple, Foster-Friendly Pricing
                            </Typography>
                            
                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3, mt: 4 }}>
                                {/* Free Account Card */}
                                <Box 
                                    sx={{ 
                                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                        borderRadius: 2,
                                        p: 3,
                                        border: '1px solid #f59e0b'
                                    }}
                                >
                                    <Typography variant="h5" sx={{ color: '#92400e', fontWeight: 600, mb: 1 }}>
                                        Free Account
                                    </Typography>
                                    <Typography variant="h3" sx={{ color: '#d97706', fontWeight: 700, mb: 2 }}>
                                        $0
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: '#78350f' }}>
                                        Create your account and explore Foster Kitten's features
                                    </Typography>
                                </Box>

                                {/* Premium Subscription Card */}
                                <Box 
                                    sx={{ 
                                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                        borderRadius: 2,
                                        p: 3,
                                        border: '2px solid #f59e0b',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}
                                >
                                    <Box 
                                        sx={{ 
                                            position: 'absolute',
                                            top: 10,
                                            right: -30,
                                            backgroundColor: '#f59e0b',
                                            color: 'white',
                                            px: 4,
                                            py: 0.5,
                                            transform: 'rotate(45deg)',
                                            fontSize: '0.75rem',
                                            fontWeight: 600
                                        }}
                                    >
                                        POPULAR
                                    </Box>
                                    <Typography variant="h5" sx={{ color: '#92400e', fontWeight: 600, mb: 1 }}>
                                        Basic Plan
                                    </Typography>
                                    <Typography variant="h3" sx={{ color: '#d97706', fontWeight: 700 }}>
                                        $3
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#92400e', mb: 2 }}>
                                        per month
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: '#78350f', mb: 2 }}>
                                        Complete kitten health monitoring tools
                                    </Typography>
                                    <Box sx={{ textAlign: 'left' }}>
                                        <Typography variant="body2" sx={{ color: '#78350f', display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                            ✓ Weight tracking
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#78350f', display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                            ✓ Stool tracking
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#78350f', display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                            ✓ Smart health notifications
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#78350f', display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                            ✓ Data visualization
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#78350f', display: 'flex', alignItems: 'center', gap: 1 }}>
                                            ✓ 1,000 entries
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>

                            <Box sx={{ mt: 4, p: 3, backgroundColor: 'rgba(255, 255, 255, 0.6)', borderRadius: 2 }}>
                                <Typography variant="h6" sx={{ color: '#92400e', mb: 2, fontWeight: 600 }}>
                                    Perfect for Fosters
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#78350f', mb: 2 }}>
                                    Cancel anytime and keep your account and data. When you foster a new litter, simply resubscribe and pick up right where you left off.
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
                                    <Typography variant="body2" sx={{ color: '#92400e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                        ✓ No setup fees
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#92400e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                        ✓ Cancel anytime
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#92400e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                        ✓ Your data is always yours
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Paper>
                </Box>
            </Container>
            
            {/* Footer with Terms and Privacy */}
            <Box 
                component="footer" 
                sx={{ 
                    maxWidth: '1280px',
                    mx: 'auto', 
                    px: { xs: 2, sm: 3, lg: 4 }, 
                    py: 4, 
                    mt: 4, 
                    borderTop: 1, 
                    borderColor: '#e5e7eb' 
                }}
            >
                <Box sx={{ 
                    display: 'flex', 
                    flexDirection: { xs: 'column', md: 'row' }, 
                    justifyContent: 'space-between', 
                    alignItems: 'center' 
                }}>
                    <Box sx={{ mb: { xs: 2, md: 0 } }}>
                        <Typography variant="body2" color="text.secondary">
                            © {new Date().getFullYear()} Foster Kitten. All rights reserved.
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 3 }}>
                        <Typography 
                            component={Link} 
                            to="/our-story" 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                                textDecoration: 'none',
                                '&:hover': { color: 'text.primary' }
                            }}
                        >
                            Our Story
                        </Typography>
                        <Typography 
                            component={Link} 
                            to="/terms" 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                                textDecoration: 'none',
                                '&:hover': { color: 'text.primary' }
                            }}
                        >
                            Terms of Service
                        </Typography>
                        <Typography 
                            component={Link} 
                            to="/privacy" 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                                textDecoration: 'none',
                                '&:hover': { color: 'text.primary' }
                            }}
                        >
                            Privacy Policy
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default LandingPage;