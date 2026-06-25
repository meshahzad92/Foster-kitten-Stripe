# Generate PWA Assets

## Required Icon Sizes

You need to generate the following icon sizes from your main logo:

### For manifest.json:
- 72x72
- 96x96
- 128x128
- 144x144
- 152x152
- 192x192 (you already have this)
- 384x384
- 512x512

### Additional iOS icons:
- 167x167 (iPad Pro)
- 180x180 (iPhone)

### Splash Screens (optional but recommended):
You can generate these using https://appsco.pe/developer/splash-screens

## Using ImageMagick to Generate Icons

If you have ImageMagick installed, you can use this script:

```bash
#!/bin/bash

# Create icons directory if it doesn't exist
mkdir -p public/icons

# Source image (use your highest resolution logo)
SOURCE="public/icons/icon-192x192.png"

# Generate all icon sizes
convert $SOURCE -resize 72x72 public/icons/icon-72x72.png
convert $SOURCE -resize 96x96 public/icons/icon-96x96.png
convert $SOURCE -resize 128x128 public/icons/icon-128x128.png
convert $SOURCE -resize 144x144 public/icons/icon-144x144.png
convert $SOURCE -resize 152x152 public/icons/icon-152x152.png
convert $SOURCE -resize 167x167 public/icons/icon-167x167.png
convert $SOURCE -resize 180x180 public/icons/icon-180x180.png
convert $SOURCE -resize 384x384 public/icons/icon-384x384.png
convert $SOURCE -resize 512x512 public/icons/icon-512x512.png

echo "Icons generated successfully!"
```

## Online Tools

If you don't have ImageMagick, you can use:
- https://www.pwabuilder.com/imageGenerator
- https://maskable.app/ (for maskable icons)
- https://realfavicongenerator.net/

## Testing Your PWA

1. **Chrome DevTools**: 
   - Open DevTools > Application > Manifest
   - Check for any warnings or errors

2. **Lighthouse**:
   - Run a Lighthouse audit (Performance, PWA, etc.)
   - Fix any PWA-related issues

3. **iOS Safari**:
   - Open your site in Safari
   - Tap Share > Add to Home Screen
   - Verify the icon and name appear correctly

4. **Android Chrome**:
   - Open your site in Chrome
   - Tap menu > Add to Home Screen
   - Verify the install process works