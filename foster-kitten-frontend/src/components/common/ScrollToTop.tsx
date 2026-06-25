/**
 * File: ScrollToTop.tsx
 * Path: src/components/common
 * 
 * Component that automatically scrolls to top of page on route changes
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top of page when pathname changes
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;