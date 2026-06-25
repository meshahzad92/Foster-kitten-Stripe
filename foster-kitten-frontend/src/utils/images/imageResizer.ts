/**
 * Client-side image resizing utilities
 * Resize images before upload to reduce storage and bandwidth usage
 */

interface ResizeOptions {
  maxWidth: number;
  maxHeight: number;
  quality?: number;
  format?: 'jpeg' | 'webp' | 'png';
}

/**
 * Resize an image file before upload
 */
export async function resizeImage(
  file: File,
  options: ResizeOptions
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }
    
    img.onload = () => {
      // Calculate new dimensions maintaining aspect ratio
      let { width, height } = img;
      const { maxWidth, maxHeight } = options;
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      
      // Set canvas dimensions
      canvas.width = width;
      canvas.height = height;
      
      // Enable image smoothing for better quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      // Draw the resized image
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to blob
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        `image/${options.format || 'jpeg'}`,
        options.quality || 0.85
      );
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };
    
    // Read the file
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Create multiple sizes of an image for responsive display
 */
export async function createImageSizes(file: File): Promise<{
  thumbnail: Blob;  // 128x128 for small displays
  medium: Blob;     // 512x512 for medium displays
  original: File;   // Keep original for full-size viewing
}> {
  const format = isWebPSupported() ? 'webp' : 'jpeg';
  
  const [thumbnail, medium] = await Promise.all([
    resizeImage(file, {
      maxWidth: 128,
      maxHeight: 128,
      quality: 0.8,
      format
    }),
    resizeImage(file, {
      maxWidth: 512,
      maxHeight: 512,
      quality: 0.85,
      format
    })
  ]);
  
  return {
    thumbnail,
    medium,
    original: file
  };
}

/**
 * Check if WebP is supported
 */
function isWebPSupported(): boolean {
  const elem = document.createElement('canvas');
  elem.width = elem.height = 1;
  return elem.toDataURL('image/webp').indexOf('image/webp') === 0;
}

/**
 * Estimate file size reduction
 */
export function estimateSizeReduction(
  originalSize: number,
  resizedSize: number
): string {
  const reduction = ((originalSize - resizedSize) / originalSize) * 100;
  return `${reduction.toFixed(0)}% smaller`;
}