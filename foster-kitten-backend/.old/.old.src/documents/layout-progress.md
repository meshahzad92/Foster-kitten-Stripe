A few key files control the margins on the left- and right-hand sides of entries across tracking pages (WeightTrackingPage, StoolTrackingPage, UriTrackingPage, ProgressPage). The margins are determined through a combination of layout components and styling in the component hierarchy.

The primary files controlling these margins are:

1. `PageLayout.tsx` - Provides the outer container structure
2. `ProgressPage.tsx` - Contains the main layout for the progress tracking page with `p-4 md:p-8` padding classes for the content area
3. The individual tracking page files (`WeightTrackingPage.tsx`, `UriTrackingPage.tsx`, `StoolTrackingPage.tsx`) - Each has identical layout with a `p-4 md:p-8` class on the outer container div and `p-4 md:p-6` on the inner white card

In`ProgressPage.tsx` specifically (line 57), it applies these margins:
```jsx
<div className="p-4 md:p-8 mt-header">
  <div className="bg-white shadow-sm rounded-lg p-4 md:p-6">
```

This creates responsive margins where on mobile there's `1rem` (p-4) padding on both sides, and on medium screens and larger, it increases to `2rem` (p-8) on the outer container, with slightly less padding (p-6 = 1.5rem) on the inner white card.

The same pattern is used in all the individual tracking pages, ensuring consistent spacing across the application. These padding classes from Tailwind CSS control the horizontal spacing that frames the entry content.