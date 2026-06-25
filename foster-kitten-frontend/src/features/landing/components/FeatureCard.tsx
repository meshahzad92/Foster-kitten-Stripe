import React, { forwardRef } from 'react';
import { Card, CardContent, Typography } from '@mui/material';

export interface Feature {
    id: string;
    title: string;
    description: string;
}

interface FeatureCardProps {
    feature: Feature;
    isVisible: boolean;
    index: number;
}

const FeatureCard = forwardRef<HTMLDivElement, FeatureCardProps>(
    ({ feature, isVisible, index }, ref) => {
        return (
            <Card
                ref={ref}
                id={feature.id}
                elevation={0}
                sx={{
                    bgcolor: 'background.paper',
                    p: 4,
                    borderRadius: 3,
                    border: 1,
                    borderColor: '#d8b4fe',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(2rem)',
                    transition: 'all 0.3s ease-out',
                    transitionDelay: `${index * 100}ms`,
                    '&:hover': {
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                        transform: isVisible ? 'translateY(0) scale(1.02)' : 'translateY(2rem)',
                    }
                }}
            >
                <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                    <Typography 
                        variant="h6" 
                        sx={{ 
                            fontWeight: 600, 
                            color: '#7c3aed', 
                            mb: 1.5
                        }}
                    >
                        {feature.title}
                    </Typography>
                    <Typography 
                        variant="body1" 
                        color="text.secondary"
                    >
                        {feature.description}
                    </Typography>
                </CardContent>
            </Card>
        );
    }
);

FeatureCard.displayName = 'FeatureCard';

export default FeatureCard;