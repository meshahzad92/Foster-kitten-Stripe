# Foster Kitten Tour System

## Overview

The tour system provides an interactive, guided walkthrough of the Foster Kitten application for new users. It automatically highlights UI elements, navigates between pages, and provides contextual information about the app's features.

## Architecture

### Core Components

```
/src/features/tour/
├── types.ts                    # TypeScript interfaces and types
├── tourSteps.ts               # Tour step definitions and content
├── TourContext.tsx            # State management and navigation logic
└── components/
    ├── TourOverlay.tsx        # Main tour UI and element highlighting
    ├── TourButton.tsx         # Tour button component for tutorials
    └── TourStartButton.tsx    # Button to initiate tours
```

### Integration Points

```
/src/
├── App.tsx                    # Tour provider wrapper
├── features/home/HomePage.tsx # Conditional tour button display
├── components/common/tutorial/
│   ├── TutorialButton.tsx     # Tour launch from help menu
│   └── useTutorial.tsx        # Tour button in markdown content
└── tutorials/content/home/take-tour.md # Tour tutorial content
```

## System Flow

### 1. Tour Initialization

```mermaid
graph TD
    A[User loads HomePage] --> B{Has kittens?}
    B -->|No| C[Show prominent tour button]
    B -->|Yes| D[Tour available in help menu]
    C --> E[User clicks tour button]
    D --> F[User selects 'Take a Tour' from help]
    E --> G[Start tour]
    F --> G
    G --> H[Navigate to Step 1]
```

### 2. Tour Navigation Flow

```mermaid
graph TD
    A[Current Step] --> B{Navigation needed?}
    B -->|Yes| C[Parse target URL]
    C --> D[Check navigation history]
    D --> E{Already navigated?}
    E -->|No| F[Navigate to target]
    E -->|Yes| G[Skip navigation]
    F --> H[Wait for page load]
    G --> H
    H --> I[Find target element]
    I --> J{Element found?}
    J -->|No| K[Retry with delay]
    J -->|Yes| L[Apply highlight]
    K --> J
    L --> M[Show tour dialog]
```

### 3. Element Highlighting System

```mermaid
graph TD
    A[Step change] --> B[Clear existing highlights]
    B --> C[Parse target selector]
    C --> D[Query DOM for element]
    D --> E{Element exists?}
    E -->|No| F[Retry after 100ms]
    E -->|Yes| G[Check element type]
    F --> H{Max retries reached?}
    H -->|No| D
    H -->|Yes| I[Continue without highlight]
    G --> J{Is tab element?}
    J -->|Yes| K[Apply inset shadow]
    J -->|No| L[Apply outer shadow]
    K --> M[Start pulse animation]
    L --> M
```

## Technical Implementation

### State Management (TourContext.tsx)

The tour uses React Context for global state management:

```typescript
interface TourState {
  isActive: boolean;        // Tour is running
  isPaused: boolean;        // Tour is paused (resume button shown)
  currentStepIndex: number; // Current step (0-based)
  totalSteps: number;       // Total number of steps
  isFirstTime: boolean;     // First-time user flag
  hasCompletedTour: boolean;// Has completed tour before
}
```

#### Key Functions

- **`startTour()`**: Initializes tour and navigates to first step
- **`nextStep()`**: Advances to next step or completes tour
- **`pauseTour()`**: Pauses tour and shows resume button
- **`resumeTour()`**: Resumes tour and returns to paused step page
- **`navigateAndAdvance()`**: Special navigation for tour buttons

### Navigation System

#### The Challenge
The tour system forces sequential navigation patterns that conflict with React Router's user-driven design. This creates several challenges:

1. **Nested Route Loops**: Routes like `/patients/records` can cause infinite navigation loops
2. **Browser Throttling**: Rapid navigation attempts trigger browser protection
3. **State Consistency**: Maintaining tour state across page changes
4. **Timing Issues**: Elements may not exist immediately after navigation

#### The Solution
A sophisticated navigation system with deduplication and intelligent route matching:

```typescript
// Navigation deduplication prevents browser throttling
const navigationKey = `${targetPath}-${targetQuery || ''}`;
const lastNavigation = sessionStorage.getItem('lastTourNavigation');

if (lastNavigation !== navigationKey) {
  sessionStorage.setItem('lastTourNavigation', navigationKey);
  navigate(currentStep.targetPage);
}
```

**Why sessionStorage?** 
- Persists across page reloads during tour
- Automatically cleared when browser tab closes
- Prevents stale navigation state

### Element Highlighting (TourOverlay.tsx)

#### Highlight Strategy
The system uses CSS classes and dynamic styling to highlight elements:

1. **Element Detection**: Uses `document.querySelector()` with retry logic
2. **Style Application**: Adds `.tour-highlight` class with CSS animations
3. **Smart Scrolling**: Only scrolls if element is not visible
4. **Special Cases**: Inset shadows for edge elements (tabs)

#### CSS Injection
Styles are dynamically injected to avoid CSS conflicts:

```css
/* Regular elements - outer shadow */
.tour-highlight {
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3);
  animation: tourPulse 2s infinite;
}

/* Tab elements - inset shadow to prevent cutoff */
.tour-highlight[id^="tab-"] {
  box-shadow: inset 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3);
  animation: tourPulseTab 2s infinite;
}
```

## Tour Steps Configuration

### Step Definition Structure

```typescript
interface TourStep {
  id: string;                // Unique identifier
  title: string;             // Step title
  icon?: ReactNode;          // Optional Material-UI icon
  content: string;           // Step description
  targetPage: string;        // URL to navigate to
  targetElement?: string;    // CSS selector for highlighting
  showNext?: boolean;        // Show next button
  showPrevious?: boolean;    // Show previous button
  showSkip?: boolean;        // Show skip button
  animation?: string;        // Dialog animation type
}
```

### Current Tour Steps

1. **Welcome** (`/home`) - Introduction with Hamsa Hand emoji
2. **Navigate to Logs** (`/home`) - Health tracking overview
3. **Kitten Selector** (`/progress`) - Patient selector explanation
4. **Weight Tab** (`/progress?tab=growth`) - Weight tracking with Scale icon
5. **Stool Tab** (`/progress?tab=stool`) - Stool tracking with Biotech icon
6. **URI Tab** (`/progress?tab=uri`) - URI tracking with Thermostat icon
7. **Navigate to Analytics** (`/progress`) - Analytics introduction
8. **Analytics Overview** (`/analytics`) - Analytics features
9. **Navigate to Records** (`/analytics`) - Medical records introduction
10. **Diagnoses Overview** (`/patients/records`) - Records features
11. **Care Guide Feature** (`/patients/records`) - Care guide badges
12. **Tour Complete** (`/patients/records`) - Completion message

### Adding New Steps

1. **Define the step** in `tourSteps.ts`:
```typescript
{
  id: 'new-feature',
  title: 'New Feature',
  icon: React.createElement(YourIcon, { sx: { fontSize: '1.5rem', color: '#9c27b0' } }),
  content: 'Description of the new feature.',
  targetPage: '/your-page?param=value',
  targetElement: '#your-element-selector',
  showNext: true,
  showPrevious: true,
  showSkip: true,
  animation: 'bounce'
}
```

2. **Add navigation logic** if needed in `TourOverlay.tsx`:
```typescript
{currentStep.id === 'new-feature' && (
  <Button onClick={() => navigateAndAdvance('/your-page')}>
    Go to New Feature
  </Button>
)}
```

## Integration Guide

### For New Pages

When adding tour support to a new page:

1. **Add data attributes** to targetable elements:
```tsx
<button data-testid="my-feature-button">
  My Feature
</button>
```

2. **Consider highlight compatibility**:
   - Edge elements may need special CSS handling
   - Ensure elements have stable selectors
   - Test highlight visibility at different viewport sizes

### For New Features

When adding a new feature to the tour:

1. **Update tour steps** in `tourSteps.ts`
2. **Add navigation logic** if the feature requires page changes
3. **Test navigation flow** especially for nested routes
4. **Verify highlight positioning** for the new elements

## Common Issues and Solutions

### Navigation Issues

**Problem**: Infinite navigation loops
**Solution**: Check nested route handling in `TourContext.tsx` navigation effect

**Problem**: Browser throttling warnings
**Solution**: Verify navigation deduplication is working correctly

**Problem**: Tour dialog disappears during navigation
**Solution**: Ensure `navigateAndAdvance` advances step before navigation

### Highlighting Issues

**Problem**: Element not highlighted
**Solution**: Check selector specificity and retry mechanism

**Problem**: Highlight cut off at screen edges
**Solution**: Add special CSS handling for edge elements

**Problem**: Highlight appears on wrong element
**Solution**: Verify selector uniqueness across pages

### State Issues

**Problem**: Tour state lost during navigation
**Solution**: Check React Context provider placement

**Problem**: Resume doesn't return to correct page
**Solution**: Verify `pausedAtPage` state management

## Performance Considerations

### Memory Management
- CSS styles are cleaned up on component unmount
- Event listeners and intervals are properly cleared
- Navigation tracking is cleared on tour completion

### DOM Queries
- Element queries use retry mechanism to avoid excessive DOM traversal
- Highlights are cleaned up immediately on step changes
- CSS injection is minimized to single style element

### Navigation Efficiency
- Navigation deduplication prevents unnecessary route changes
- Smart route matching reduces navigation attempts
- SessionStorage prevents duplicate navigation across page reloads

## Testing Strategy

### Unit Tests
Focus on testing individual functions and state changes:
- Tour state transitions
- Navigation logic edge cases
- Element highlighting retry mechanism

### Integration Tests
Test the complete tour flow:
- Full tour completion
- Pause/resume functionality
- Navigation between different page types

### E2E Tests
Test user experience:
- Tour auto-start for new users
- Element highlighting visibility
- Responsive behavior on different screen sizes

## Future Improvements

### Potential Enhancements
1. **Tour Analytics**: Track completion rates and drop-off points
2. **Branching Tours**: Different tours for different user types
3. **Interactive Elements**: Allow users to interact with highlighted elements
4. **Voice Narration**: Audio descriptions for accessibility
5. **Tour Customization**: Allow users to skip sections or change pace

### Architecture Improvements
1. **State Persistence**: Save tour progress across sessions
2. **Dynamic Steps**: Generate tour steps based on user's actual data
3. **Lazy Loading**: Load tour content on demand
4. **Error Recovery**: Better handling of navigation failures

## Maintenance

### Regular Tasks
- Update tour content when UI changes
- Test tour flow after major feature additions
- Monitor browser console for navigation warnings
- Update selectors if page structure changes

### When to Update the Tour
- New major features are added
- UI layout significantly changes
- User feedback indicates confusion
- Analytics show high drop-off rates at specific steps

## Troubleshooting

### Debug Mode
Enable detailed logging by adding to `TourContext.tsx`:
```typescript
console.log('Tour Navigation:', { 
  currentStep: currentStep?.id, 
  targetPage: currentStep?.targetPage, 
  currentLocation: location.pathname 
});
```

### Common Console Errors
- **"Throttling navigation"**: Navigation deduplication issue
- **"Cannot access before initialization"**: Component hoisting issue
- **"Element not found"**: Selector or timing issue

This documentation should be updated whenever significant changes are made to the tour system.