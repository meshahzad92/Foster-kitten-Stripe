# Performance Optimization Guide

Based on PageSpeed Insights showing 254 KiB of unused JavaScript, here's a comprehensive optimization plan:

## 1. Immediate Actions (High Priority)

### A. Update Vite Configuration
Replace your current `vite.config.ts` with the optimized version in `vite.config.optimization.ts`:
- Better code splitting strategy
- Terser minification for smaller bundles
- More granular Firebase chunking
- Separate chunks for icons, dates, forms, etc.

### B. Optimize Material-UI Imports
Although you're already using named imports (good!), ensure you're not importing unused components:

```typescript
// ✅ Good - tree-shakeable
import { Button, TextField } from '@mui/material';

// ❌ Bad - imports entire library
import * as MUI from '@mui/material';
```

### C. Dynamic Import Heavy Components
For components that aren't needed on initial load:

```typescript
// For charts (only load when analytics page is accessed)
const RechartsComponents = lazy(() => import('./components/charts/RechartsWrapper'));

// For date pickers (only load when forms need them)
const DatePicker = lazy(() => import('@mui/x-date-pickers/DatePicker'));

// For heavy features
const MarkdownViewer = lazy(() => import('./components/MarkdownViewer'));
```

## 2. Route-Level Optimizations

### A. Implement Route Prefetching
Add prefetching for likely next routes:

```typescript
// In your route components
import { prefetch } from 'react-router-dom';

// Prefetch analytics when on dashboard
useEffect(() => {
  if (currentPage === 'home') {
    // Prefetch analytics route
    prefetch('/analytics');
  }
}, [currentPage]);
```

### B. Split Heavy Routes Further
Create sub-bundles for heavy features:

```typescript
// Instead of loading entire AnalyticsPage
const AnalyticsPage = lazy(() => import('./AnalyticsPage'));

// Split into smaller chunks
const WeightAnalytics = lazy(() => import('./analytics/WeightAnalytics'));
const StoolAnalytics = lazy(() => import('./analytics/StoolAnalytics'));
const UriAnalytics = lazy(() => import('./analytics/UriAnalytics'));
```

## 3. Firebase Optimization

### A. Use Modular SDK Imports
Convert all Firebase imports to modular format:

```typescript
// ❌ Old way
import firebase from 'firebase/app';
import 'firebase/auth';
import 'firebase/firestore';

// ✅ New way - tree-shakeable
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, query } from 'firebase/firestore';
```

### B. Lazy Load Firebase Features
Only load Firebase services when needed:

```typescript
// Lazy load storage only when uploading photos
const uploadPhoto = async (file: File) => {
  const { getStorage, ref, uploadBytes } = await import('firebase/storage');
  const storage = getStorage();
  // ... upload logic
};
```

## 4. Material-UI Icon Optimization

### A. Import Icons Individually
Never import all icons:

```typescript
// ❌ Bad - imports ALL icons (several MB!)
import * as Icons from '@mui/icons-material';

// ✅ Good - only what you need
import HomeIcon from '@mui/icons-material/Home';
import SettingsIcon from '@mui/icons-material/Settings';
```

### B. Create Icon Bundle
For commonly used icons, create a central export:

```typescript
// src/components/icons/index.ts
export { default as HomeIcon } from '@mui/icons-material/Home';
export { default as SettingsIcon } from '@mui/icons-material/Settings';
// ... other commonly used icons
```

## 5. Component-Level Optimizations

### A. Implement React.memo for Heavy Components
```typescript
export const WeightChart = React.memo(({ data }) => {
  // Heavy chart rendering
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.data === nextProps.data;
});
```

### B. Use useMemo for Expensive Calculations
```typescript
const expensiveData = useMemo(() => {
  return processLargeDataset(rawData);
}, [rawData]);
```

## 6. Bundle Analysis

### A. Add Bundle Analyzer
```bash
npm install --save-dev rollup-plugin-visualizer
```

Update vite.config.ts:
```typescript
import { visualizer } from 'rollup-plugin-visualizer';

// In plugins array
visualizer({
  open: true,
  filename: 'bundle-stats.html',
  gzipSize: true,
  brotliSize: true,
})
```

### B. Regular Analysis
Run build and analyze:
```bash
npm run build
# Check generated bundle-stats.html
```

## 7. Advanced Optimizations

### A. Implement Service Worker Caching
Update your service worker to cache critical assets:

```javascript
// Cache API responses
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
});
```

### B. Use Resource Hints
Add to your index.html:

```html
<!-- Preconnect to Firebase -->
<link rel="preconnect" href="https://firebaseapp.com">
<link rel="preconnect" href="https://firestore.googleapis.com">

<!-- Prefetch critical routes -->
<link rel="prefetch" href="/assets/analytics-chunk.js">
```

## 8. Monitoring

### A. Set Up Performance Monitoring
```typescript
// Add to your app initialization
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric) {
  // Send to your analytics service
  console.log(metric);
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

## Expected Results

After implementing these optimizations:
- Initial bundle size: ~100-150KB (down from 277KB)
- Unused JavaScript: <50KB (down from 254KB)
- First Contentful Paint: <1.5s
- Time to Interactive: <3s

## Implementation Priority

1. **Week 1**: Update Vite config, optimize imports
2. **Week 2**: Implement dynamic imports for heavy components
3. **Week 3**: Firebase modular SDK migration
4. **Week 4**: Bundle analysis and fine-tuning

Remember to test thoroughly after each optimization step!