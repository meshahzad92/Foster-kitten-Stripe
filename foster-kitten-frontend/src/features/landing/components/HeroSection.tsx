import React, { lazy, Suspense, useEffect } from 'react';
import { Box, Typography, Container } from '@mui/material';
import heartIcon from '@/assets/images/heart.svg';

// Lazy load logo component
const LandingPageLogo = lazy(() => import('@/components/logos/LandingPageLogo'));

// Simple placeholder while the logo loads
const LogoPlaceholder = () => (
    <Box 
        sx={{ 
            width: 224, 
            height: 224, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            bgcolor: '#f3f4f6', 
            borderRadius: 2,
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
        }}
    >
        <Typography variant="h6" color="text.secondary">Loading...</Typography>
    </Box>
);

const HeroSection: React.FC = () => {
    // CSS for heart animation
    const heartAnimationStyle = {
        animation: 'pulseOnce 1s ease-in-out'
    };

    // Inject keyframes for the animation
    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes pulseOnce {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.2); }
            }
        `;
        document.head.appendChild(style);
        return () => {
            document.head.removeChild(style);
        };
    }, []);

    return (
        <Box sx={{ pt: { xs: 6, sm: 8 }, pb: 8 }}>
            <Container maxWidth="lg">
                <Box sx={{ textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ width: 224, height: 224 }}>
                            <Suspense fallback={<LogoPlaceholder />}>
                                <LandingPageLogo />
                            </Suspense>
                        </Box>
                        <Typography 
                            variant="h1" 
                            sx={{ 
                                fontSize: { xs: '2.5rem', sm: '3rem' },
                                fontWeight: 700,
                                color: 'text.primary',
                                lineHeight: 1.2,
                                fontFamily: 'Nunito, sans-serif'
                            }}
                        >
                            Foster Kitten
                        </Typography>
                        <Typography 
                            variant="h4" 
                            sx={{ 
                                fontSize: { xs: '1.25rem', sm: '1.5rem' },
                                color: '#7c3aed',
                                mt: 2,
                                fontStyle: 'italic',
                                textAlign: 'center',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexWrap: 'wrap',
                                gap: 1
                            }}
                        >
                            The app that helps fosters care for the kittens they love
                            <Box 
                                component="img"
                                src={heartIcon} 
                                alt="heart"
                                sx={{
                                    width: 24,
                                    height: 24,
                                    display: 'inline-block',
                                    verticalAlign: 'bottom',
                                    ...heartAnimationStyle
                                }}
                            />
                        </Typography>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default HeroSection;