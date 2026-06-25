/**
 * File: ExpressiveCarousel.tsx
 * Path: src/features/landing/components
 * 
 * Material Design Expressive carousel with squash/expand animations
 */

import React, { useState, useEffect, useRef } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Import the carousel images
import weightIpad from '@/assets/images/weight-ipad-mini.webp';
import stoolIpad from '@/assets/images/stool-ipad-mini.webp';
import uriIpad from '@/assets/images/uri-ipad-mini.webp';
import weightAnalytics from '@/assets/images/weight-analytics-ipad-mini.webp';
import stoolAnalytics from '@/assets/images/stool-anlaytics-ipad-mini.webp'; // Note: keeping the typo from the actual filename
import uriAnalytics from '@/assets/images/uri-analytics-ipad-mini.webp';
import kittenPhoto from '@/assets/images/kitten-photo-ipad-mini.webp';
import careGuide from '@/assets/images/careguide-ipad-mini.webp';
import diagnoses from '@/assets/images/diagnoses-ipad-mini.webp';

interface CarouselItem {
  id: string;
  src: string;
  title: string;
  description: string;
}

interface VisibleCarouselItem extends CarouselItem {
  position: number;
  isCurrent: boolean;
}

const carouselItems: CarouselItem[] = [
  {
    id: 'weight-tracking',
    src: weightIpad,
    title: 'Quick Entries',
    description: 'Easy one-handed entry of kitten data for busy fosters'
  },
  {
    id: 'stool-monitoring',
    src: stoolIpad,
    title: 'Color Coding',
    description: 'Health data color-coded for quick assessment',
  },
  {
    id: 'uri-assessment',
    src: uriIpad,
    title: 'URI Assessment',
    description: 'Monitor respiratory symptoms with severity scoring'
  },
  {
    id: 'kitten-photo',
    src: kittenPhoto,
    title: 'Kitten Photos',
    description: 'Add kitten profile pictures to patient records'
  },
  {
    id: 'care-guide',
    src: careGuide,
    title: 'Care Guides',
    description: 'Access care instructions for common kitten diagnoses'
  },
  {
    id: 'diagnoses',
    src: diagnoses,
    title: 'Health Diagnoses',
    description: 'Keep personal records of veterinarian diagnoses'
  },
  {
    id: 'weight-analytics',
    src: weightAnalytics,
    title: 'Weight Analytics',
    description: 'Visualize growth patterns and identify trends'
  },
  {
    id: 'stool-analytics',
    src: stoolAnalytics,
    title: 'Stool Analytics',
    description: 'Monitor stool data over time',
  },
  {
    id: 'uri-analytics',
    src: uriAnalytics,
    title: 'URI Analytics',
    description: 'Track respiratory health over time'
  }
];

const ExpressiveCarousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [visibleItems, setVisibleItems] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-advance carousel
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  // Handle responsive visible items
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setVisibleItems(1);
      } else if (width < 1024) {
        setVisibleItems(2);
      } else {
        setVisibleItems(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  };

  // Calculate which items to show
  const getVisibleItems = (): VisibleCarouselItem[] => {
    const items: VisibleCarouselItem[] = [];
    for (let i = 0; i < visibleItems; i++) {
      const index = (currentIndex + i) % carouselItems.length;
      items.push({
        ...carouselItems[index],
        position: i,
        isCurrent: i === 0
      });
    }
    return items;
  };

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        py: 6,
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography
          variant="h3"
          sx={{
            fontSize: { xs: '2rem', md: '2.5rem' },
            fontWeight: 600,
            color: '#1a1a1a',
            mb: 2
          }}
        >
          See Foster Kitten in Action
        </Typography>
        <Typography
          variant="h6"
          sx={{
            color: '#666',
            fontSize: { xs: '1rem', md: '1.125rem' },
            maxWidth: '600px',
            mx: 'auto'
          }}
        >
          From data entry to analytics, discover how Foster Kitten makes kitten care easier
        </Typography>
      </Box>

      {/* Carousel Container */}
      <Box
        sx={{
          position: 'relative',
          height: { xs: '400px', md: '500px' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, md: 4 }
        }}
      >
        {/* Navigation Buttons */}
        <IconButton
          onClick={prevSlide}
          sx={{
            position: 'absolute',
            left: { xs: 8, md: 16 },
            zIndex: 10,
            bgcolor: 'white',
            boxShadow: 3,
            width: 48,
            height: 48,
            '&:hover': {
              bgcolor: '#f5f5f5',
              transform: 'scale(1.05)'
            },
            transition: 'all 0.2s ease'
          }}
        >
          <ChevronLeft />
        </IconButton>

        <IconButton
          onClick={nextSlide}
          sx={{
            position: 'absolute',
            right: { xs: 8, md: 16 },
            zIndex: 10,
            bgcolor: 'white',
            boxShadow: 3,
            width: 48,
            height: 48,
            '&:hover': {
              bgcolor: '#f5f5f5',
              transform: 'scale(1.05)'
            },
            transition: 'all 0.2s ease'
          }}
        >
          <ChevronRight />
        </IconButton>

        {/* Carousel Items */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            gap: { xs: 2, md: 3 }
          }}
        >
          <AnimatePresence>
            {getVisibleItems().map((item, index) => {
              const isCurrent = index === 0;
              const isSecondary = index === 1;
              
              return (
                <motion.div
                  key={`${item.id}-${currentIndex}`}
                  layout
                  initial={{ 
                    opacity: 0, 
                    scale: 0.8,
                    x: index * 100
                  }}
                  animate={{ 
                    opacity: isCurrent ? 1 : 0.6,
                    scale: isCurrent ? 1 : (isSecondary ? 0.85 : 0.7),
                    x: 0,
                    z: isCurrent ? 10 : 0
                  }}
                  exit={{ 
                    opacity: 0, 
                    scale: 0.8,
                    x: -100
                  }}
                  transition={{
                    duration: 0.6,
                    ease: [0.4, 0, 0.2, 1]
                  }}
                  whileHover={isCurrent ? { 
                    scale: 1.02,
                    transition: { duration: 0.2 }
                  } : undefined}
                  onClick={() => !isCurrent && goToSlide((currentIndex + index) % carouselItems.length)}
                  style={{
                    cursor: isCurrent ? 'default' : 'pointer',
                    flex: isCurrent ? '0 0 auto' : '0 0 auto',
                    maxWidth: isCurrent ? '400px' : '300px',
                    width: '100%'
                  }}
                >
                  <Box
                    sx={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '4/3',
                      borderRadius: 3,
                      overflow: 'hidden',
                      boxShadow: isCurrent ? 8 : 4,
                      transition: 'box-shadow 0.3s ease'
                    }}
                  >
                    {/* Image */}
                    <Box
                      component="img"
                      src={item.src}
                      alt={item.title}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.6s ease'
                      }}
                    />

                    {/* Overlay for non-current items */}
                    {!isCurrent && (
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          bgcolor: 'rgba(0, 0, 0, 0.2)',
                          transition: 'opacity 0.3s ease'
                        }}
                      />
                    )}

                    {/* Title overlay for current item */}
                    {isCurrent && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.4 }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            background: 'linear-gradient(transparent, rgba(0, 0, 0, 0.8))',
                            p: 3,
                            color: 'white'
                          }}
                        >
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 600,
                              mb: 0.5,
                              fontSize: { xs: '1rem', md: '1.25rem' }
                            }}
                          >
                            {item.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              opacity: 0.9,
                              fontSize: { xs: '0.875rem', md: '1rem' }
                            }}
                          >
                            {item.description}
                          </Typography>
                        </Box>
                      </motion.div>
                    )}
                  </Box>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </Box>
      </Box>

      {/* Dots Indicator */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          gap: 1,
          mt: 4
        }}
      >
        {carouselItems.map((_, index) => (
          <Box
            key={index}
            onClick={() => goToSlide(index)}
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              bgcolor: index === currentIndex ? '#db2777' : '#d1d5db',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'scale(1.2)',
                bgcolor: index === currentIndex ? '#be185d' : '#9ca3af'
              }
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

export default ExpressiveCarousel;