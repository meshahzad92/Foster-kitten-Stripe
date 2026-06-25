import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Typography, Container } from '@mui/material';

interface LandingHeaderProps {
    isScrolled: boolean;
}

const LandingHeader: React.FC<LandingHeaderProps> = ({ isScrolled }) => {
    const navigate = useNavigate();

    return (
        <Box 
            component="header" 
            sx={{
                width: '100%',
                pt: 'env(safe-area-inset-top, 1rem)',
                position: 'sticky',
                top: 0,
                zIndex: 50,
                transition: 'all 0.3s ease',
                bgcolor: isScrolled ? 'rgba(255, 255, 255, 0.8)' : 'transparent',
                backdropFilter: isScrolled ? 'blur(12px)' : 'none',
                boxShadow: isScrolled ? 1 : 'none'
            }}
        >
            <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, lg: 4 }, py: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <Box sx={{ 
                        display: 'flex', 
                        flexDirection: { xs: 'column', sm: 'row' }, 
                        alignItems: { xs: 'flex-end', sm: 'center' }, 
                        gap: { xs: 2, sm: 3 } 
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography 
                                variant="body2" 
                                color="text.secondary" 
                                sx={{ mr: 1.5, fontSize: { xs: '0.875rem', sm: '1rem' } }}
                            >
                                Have an account already?
                            </Typography>
                            <Button 
                                onClick={() => navigate('/auth?tab=login')}
                                variant="outlined"
                                size="small"
                                sx={{
                                    color: '#db2777',
                                    borderColor: '#fce7f3',
                                    fontSize: { xs: '0.875rem', sm: '1rem' },
                                    px: 2,
                                    py: 1,
                                    '&:hover': {
                                        color: '#be185d',
                                        borderColor: '#fbcfe8',
                                        bgcolor: '#fdf2f8'
                                    }
                                }}
                            >
                                Login
                            </Button>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography 
                                variant="body2" 
                                color="text.secondary" 
                                sx={{ mr: 1.5, fontSize: { xs: '0.875rem', sm: '1rem' } }}
                            >
                                Start today
                            </Typography>
                            <Button 
                                onClick={() => navigate('/auth?tab=signup')}
                                variant="outlined"
                                size="small"
                                sx={{
                                    color: '#db2777',
                                    borderColor: '#fce7f3',
                                    fontSize: { xs: '0.875rem', sm: '1rem' },
                                    px: 2,
                                    py: 1,
                                    '&:hover': {
                                        color: '#be185d',
                                        borderColor: '#fbcfe8',
                                        bgcolor: '#fdf2f8'
                                    }
                                }}
                            >
                                Signup
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default LandingHeader;