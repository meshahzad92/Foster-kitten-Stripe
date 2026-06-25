# Firebase Image Resize Configuration

## Install the Extension

1. Go to Firebase Console > Extensions
2. Search for "Resize Images"
3. Install with these settings:

### Configuration:
- **Cloud Storage bucket**: `<your-bucket>.appspot.com`
- **Sizes to resize**: `128x128,256x256,512x512`
- **Resized image file name**: `{name}_{size}`
- **Deletion of original file**: `No` (keep originals)
- **Image type**: `jpeg,png,webp`
- **Output format**: `webp` (best for web performance)
- **Cache-Control header**: `public, max-age=31536000`

## How it works:
When a user uploads a photo, Firebase will automatically create:
- `photo_128x128.webp` - For mobile thumbnails
- `photo_256x256.webp` - For desktop thumbnails  
- `photo_512x512.webp` - For larger displays
- `photo.jpg` - Original (for full-size viewing if needed)

## Implementation in Code:

```typescript
// In FirestorePatientAdapter.ts
function getOptimizedPhotoUrl(originalUrl: string, size: 'thumbnail' | 'medium' | 'full'): string {
  // Extract the file name and extension
  const urlObj = new URL(originalUrl);
  const pathParts = urlObj.pathname.split('/');
  const fileName = pathParts[pathParts.length - 1];
  const [name, ext] = fileName.split('.');
  
  // Determine the size suffix
  const sizeMap = {
    'thumbnail': '_128x128',
    'medium': '_256x256',
    'full': '' // Use original
  };
  
  const suffix = sizeMap[size];
  if (!suffix) return originalUrl; // Return original for full size
  
  // Replace the file name with the resized version
  const resizedFileName = `${name}${suffix}.webp`;
  return originalUrl.replace(fileName, resizedFileName);
}
```