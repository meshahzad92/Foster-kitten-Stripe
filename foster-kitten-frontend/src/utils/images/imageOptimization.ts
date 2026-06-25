/**
 * Image optimization utilities
 */

/**
 * Get the appropriate image size based on device and display size
 */
export function getOptimalImageSize(displaySize: 'small' | 'medium' | 'large'): number {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const pixelRatio = window.devicePixelRatio || 1;
  
  // Base sizes (in CSS pixels)
  const baseSizes = {
    small: 40,
    medium: isMobile ? 64 : 80,
    large: isMobile ? 96 : 128
  };
  
  // Calculate actual needed size considering pixel ratio
  // But cap it to avoid downloading unnecessarily large images
  const optimalSize = Math.min(
    baseSizes[displaySize] * pixelRatio,
    256 // Max size for profile photos
  );
  
  // Round to common sizes for better caching
  if (optimalSize <= 128) return 128;
  if (optimalSize <= 256) return 256;
  return 512;
}

/**
 * Add image optimization parameters to Firebase Storage URLs
 * Note: This only works if you're using a Firebase Function or image proxy
 */
export function optimizeImageUrl(
  url: string | undefined, 
  size: 'small' | 'medium' | 'large'
): string | undefined {
  if (!url) return undefined;
  
  // For now, just return the original URL
  // This is where you would add optimization parameters
  // once the Firebase extension is installed
  return url;
}

/**
 * Create a low-quality placeholder image data URL
 * This can be shown immediately while the real image loads
 */
export function createPlaceholderDataUrl(color: string = '#e5e7eb'): string {
  // 1x1 pixel colored image
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'%3E%3Crect width='1' height='1' fill='${encodeURIComponent(color)}'/%3E%3C/svg%3E`;
}

/**
 * Check if WebP is supported (better compression)
 */
export function isWebPSupported(): boolean {
  const elem = document.createElement('canvas');
  elem.width = elem.height = 1;
  return elem.toDataURL('image/webp').indexOf('image/webp') === 0;
}