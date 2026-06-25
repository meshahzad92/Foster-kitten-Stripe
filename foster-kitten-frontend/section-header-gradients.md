# Patient Records Section Header Gradients

## Overview

The Foster Kitten app uses specific gradient color schemes for different section headers in the Patient Records feature. These gradients help visually distinguish between different types of content and create a cohesive visual hierarchy within the application.

## OKLCH Color System (Updated April 2025)

The app now uses the OKLCH color space for all color definitions, providing better perceptual uniformity and access to a wider color gamut than the previously used HSL. This matches Tailwind CSS's approach in version 3.3+.

### Understanding OKLCH Format

OKLCH colors are defined with these components:
- `oklch(lightness chroma hue / alpha)`
  - **Lightness**: 0-100% (0 is black, 100 is white)
  - **Chroma**: Color intensity/saturation (0 is grayscale)
  - **Hue**: Color angle in degrees (similar to HSL)
  - **Alpha**: Optional transparency value

### Common Hue Values
- Reds: 0-30
- Oranges: 30-60
- Yellows: 60-90
- Greens: 110-160
- Teals: 170-190
- Blues: 200-240
- Purples: 250-320
- Pinks: 320-350

## Section Gradients

Section gradients are now centralized in CSS custom properties in `index.css`:

```css
/* Section gradients for Patient Records using Tailwind color names in OKLCH */
--gradient-status: linear-gradient(to right, oklch(95% 0.05 296), oklch(92% 0.07 296));
--gradient-vitals: linear-gradient(to right, oklch(95% 0.08 85), oklch(90% 0.1 85), oklch(87% 0.12 75));
--gradient-info: linear-gradient(to right, oklch(95% 0.05 230), oklch(90% 0.08 230));
--gradient-treatment: linear-gradient(to right, oklch(96% 0.04 296), oklch(92% 0.07 280));
--gradient-diagnosis: linear-gradient(to right, oklch(96% 0.03 350), oklch(85% 0.12 296));
```

## Section-Specific Gradient Colors

Each major section in Patient Records follows a consistent color theme:

### 1. Patient Vitals Section (Age & Weight)
**Theme**: Yellow/amber gradient (OKLCH values with yellows ~85°)

### 2. Patient Status Section
**Theme**: Purple gradient (OKLCH values with purples ~296°)

### 3. Treatment Protocol Field  
**Theme**: Purple to violet gradient (OKLCH values ~296° to ~280°)

### 4. Diagnosis Section
**Theme**: Pink to violet gradient (OKLCH values ~350° to ~296°)

### 5. Info Section
**Theme**: Blue gradient (OKLCH values ~230°)

## Using Section Gradients

The gradients are applied via utility classes in the theme system:

```tsx
// Example using the centralized gradient system
<div className={theme.sections.diagnosis.headerBg}>
  <h3 className={theme.sections.diagnosis.title}>Diagnosis</h3>
</div>
```

## Color Theme Configuration

The colors used in these gradients come from:

1. **CSS Variables**: Defined in `index.css` with OKLCH values
2. **Tailwind Configuration**: The `tailwind.config.js` references these CSS variables
3. **Theme Utilities**: The `theme.ts` file contains mappings for applying these colors via classes

## Modifying Colors

To modify a section's gradient:

1. Locate the gradient in `index.css` (search for `--gradient-[section-name]`)
2. Adjust the OKLCH values:
   - For lighter/darker: Change the first percentage value
   - For more vibrant colors: Increase the middle value (chroma)
   - For different hues: Adjust the last number

Example (making diagnosis gradient more vibrant):
```css
/* Original */
--gradient-diagnosis: linear-gradient(to right, oklch(96% 0.03 350), oklch(85% 0.12 296));

/* More vibrant */
--gradient-diagnosis: linear-gradient(to right, oklch(96% 0.06 350), oklch(85% 0.18 296));
```

## Benefits of OKLCH

1. **Perceptual uniformity**: Colors with the same lightness actually appear equally bright
2. **Wider color gamut**: Can represent more vibrant colors that HSL can't handle
3. **Better gradients**: More natural transitions between colors
4. **Future-proof**: Modern color standard supported by modern browsers and Tailwind CSS

## Resources for OKLCH Colors

- [OKLCH Color Picker](https://oklch.com)
- [Tailwind CSS Color Documentation](https://tailwindcss.com/docs/customizing-colors)
- [OKLCH in CSS Explainer](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)