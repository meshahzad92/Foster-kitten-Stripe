/**
 * File: constants.ts
 * Path: src/domain/photo
 */

// NEW FILE: src/domain/photo/constants.ts
export const PHOTO_DIMENSIONS = {
    standard: "400px",
    thumbnail: "48px",
    profile: "200px"
  } as const;
  
  export const FILE_SIZE_LIMITS = {
    standard: "5MB",
    large: "10MB"
  } as const;