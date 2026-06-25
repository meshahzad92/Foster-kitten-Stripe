/**
 * Network connection utilities for optimizing mobile performance
 */

// Type definitions for Network Information API
interface NetworkInformation {
  effectiveType?: '2g' | '3g' | '4g' | 'slow-2g';
  saveData?: boolean;
  downlink?: number;
  rtt?: number;
}

// Extended navigator interface for vendor-prefixed properties
interface ExtendedNavigator extends Navigator {
  mozConnection?: NetworkInformation;
  webkitConnection?: NetworkInformation;
}

/**
 * Get the current network connection information
 */
export function getNetworkInfo(): NetworkInformation | null {
  const nav = navigator as ExtendedNavigator;
  
  // Check if the existing connection has our expected properties
  if ('connection' in nav && nav.connection && typeof nav.connection === 'object') {
    const conn = nav.connection as any;
    if ('effectiveType' in conn || 'saveData' in conn || 'downlink' in conn) {
      return conn as NetworkInformation;
    }
  }
  
  // Check vendor-prefixed versions
  return nav.mozConnection || nav.webkitConnection || null;
}

/**
 * Check if the user is on a slow connection
 */
export function isSlowConnection(): boolean {
  const connection = getNetworkInfo();
  if (!connection) return false;
  
  // Check if user has data saver enabled
  if (connection.saveData) return true;
  
  // Check effective connection type
  const slowTypes = ['slow-2g', '2g', '3g'];
  if (connection.effectiveType && slowTypes.includes(connection.effectiveType)) {
    return true;
  }
  
  // Check download speed (if available)
  if (connection.downlink && connection.downlink < 1.5) {
    return true; // Less than 1.5 Mbps
  }
  
  return false;
}

/**
 * Check if the device is likely on mobile data (not WiFi)
 */
export function isOnMobileData(): boolean {
  const connection = getNetworkInfo();
  if (!connection) return false;
  
  // This is a heuristic - mobile data often has higher RTT
  if (connection.rtt && connection.rtt > 100) {
    return true;
  }
  
  // Another heuristic - effective type on mobile data is often 3g or slower
  if (connection.effectiveType && ['slow-2g', '2g', '3g'].includes(connection.effectiveType)) {
    return true;
  }
  
  return false;
}

/**
 * Get recommended timeout based on connection quality
 */
export function getImageLoadTimeout(): number {
  const connection = getNetworkInfo();
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  
  if (!connection) {
    return isMobile ? 20000 : 10000; // 20s mobile, 10s desktop
  }
  
  // Adjust timeout based on connection quality
  switch (connection.effectiveType) {
    case 'slow-2g':
    case '2g':
      return 30000; // 30 seconds for very slow connections
    case '3g':
      return 20000; // 20 seconds for 3G
    case '4g':
    default:
      return isMobile ? 15000 : 5000; // 15s mobile, 5s desktop on good connection
  }
}