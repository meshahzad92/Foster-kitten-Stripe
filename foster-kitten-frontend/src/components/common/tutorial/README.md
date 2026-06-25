# Markdown-Based Tutorial System

This document describes the markdown-based tutorial system implemented in the Foster Kitten application. The system allows for a clean separation between tutorial content and code, making it easier to maintain and update tutorials without modifying React components.

## Directory Structure

```
src/
└── tutorials/
    ├── content/
    │   ├── progress/         # Markdown files for Progress page
    │   │   ├── add-kitten.md
    │   │   ├── weight-entry.md
    │   │   └── ...
    │   └── analytics/        # Markdown files for Analytics page
    │       ├── weight-analytics.md
    │       ├── stool-analytics.md
    │       └── ...
    ├── index.ts              # Main exports
    ├── types.ts              # Type definitions
    ├── useTutorial.tsx       # React hook for tutorial management
    └── loader.ts             # Utilities for loading markdown
```

## Key Components

### 1. Markdown Files

Tutorials are stored as markdown files with frontmatter for metadata:

```markdown
---
title: Adding a New Kitten
iconName: Cat
---

To add a new kitten to your records:

1. Click the "**Select Kitten**" button at the top of the screen
2. In the dropdown, click "**+ New**"
3. Fill out the kitten's details on the form
4. Click "**Save**" to create the kitten's record

*Tip: Make sure to enter an accurate birth date, as this is used to calculate age-based metrics.*
```

### 2. Vite Configuration

The system uses a custom Vite plugin to handle markdown imports:

```typescript
// In vite.config.ts
{
  name: 'vite-plugin-raw-md',
  transform(code, id) {
    // Only process .md files
    if (!id.endsWith('.md')) {
      return null;
    }
    
    // Return the content of the file as a string
    const content = fs.readFileSync(id, 'utf-8');
    return `export default ${JSON.stringify(content)};`;
  }
}
```

### 3. Tutorial Hook

A custom React hook (`useTutorial`) provides a simple interface for components to use:

```typescript
const { 
  topics,              // Available tutorial topics for the current context
  activeTutorial,      // Currently selected tutorial (null if none)
  isLoading,           // Loading status
  error,               // Error if loading failed
  selectTutorial,      // Function to select a tutorial by ID
  clearTutorial        // Function to clear the selected tutorial
} = useTutorial({ 
  feature: 'progress', 
  context: 'growth'    // Optional context to filter topics
});
```

## Usage

### Adding a New Tutorial

1. Create a new markdown file in the appropriate directory:
   ```
   src/tutorials/content/[feature]/[tutorial-id].md
   ```

2. Add frontmatter with title and icon name:
   ```markdown
   ---
   title: Your Tutorial Title
   iconName: IconName
   ---
   ```
   
   Available icons: `Scale`, `FileText`, `Cat`, `Edit2`, `BarChart2`, `Info`, `Thermometer`, `AlertTriangle`, `Calculator`, `Clock`

3. Write your tutorial content using markdown syntax

### Integrating with a Page Component

```typescript
import { useTutorial } from '@/tutorials';

const YourPageComponent = () => {
  const { 
    topics: tutorialTopics, 
    activeTutorial,
    isLoading: isTutorialLoading,
    error: tutorialError,
    selectTutorial: handleTutorialSelect,
    clearTutorial
  } = useTutorial({ 
    feature: 'yourFeature', 
    context: activeContext 
  });
  
  return (
    <div>
      {/* Pass topics to your navigation component */}
      <TopHeader
        tutorialTopics={tutorialTopics}
        onSelectTutorial={handleTutorialSelect}
      />
      
      {/* Display active tutorial if one is selected */}
      {activeTutorial && (
        <TutorialContent
          tutorial={activeTutorial}
          onClose={clearTutorial}
        />
      )}
      
      {/* Show loading state if needed */}
      {isTutorialLoading && (
        <div className="loading-indicator">Loading tutorial...</div>
      )}
      
      {/* Rest of your component */}
    </div>
  );
};
```

## Markdown Features

The system supports standard markdown features:

- **Bold text**: Using `**bold**`
- **Italic text**: Using `*italic*`
- **Ordered lists**: Using `1.`, `2.`, etc.
- **Unordered lists**: Using `-` or `*`
- **Paragraphs**: Separated by blank lines

## Adding New Features

To add support for a new feature:

1. Create a new directory under `src/tutorials/content/`
2. Add your markdown files
3. Update `types.ts` to include your feature in the `TutorialFeature` type
4. Add your feature's topics to the `TUTORIAL_TOPICS` object

## Troubleshooting

### Tutorials not showing up?

- Check that the markdown file exists in the correct location
- Verify the frontmatter is correctly formatted
- Make sure the tutorial ID matches the filename (without the .md extension)
- Check the browser console for import errors

### Icons not displaying?

- Ensure the `iconName` in frontmatter matches one of the available icons
- Icons must match the exact spelling and case of Lucide icon components

## Best Practices

- Keep tutorials concise and focused on a single topic
- Use step-by-step instructions for processes
- Include tips and visual references where helpful
- Use consistent formatting across tutorials
- Add screenshots or diagrams when appropriate

## Implementation Details

The system uses:
- React hooks for state management
- Dynamic imports for loading markdown files
- A custom Vite plugin for processing markdown
- React-Markdown for rendering markdown content
- Remark and Rehype plugins for enhancing markdown features and security