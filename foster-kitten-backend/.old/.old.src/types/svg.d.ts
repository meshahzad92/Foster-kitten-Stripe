/**
 * File: svg.d.ts
 * Path: src/types
 */

// src/types/svg.d.ts

// For direct SVG imports
declare module '*.svg' {
  import * as React from 'react';
  const ReactComponent: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
  const content: string;
  export { ReactComponent };
  export default content;
}

// For imports with ?react query
declare module '*.svg?react' {
  import * as React from 'react';
  const SVGComponent: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
  export default SVGComponent;
}

// For imports with ?url query
declare module '*.svg?url' {
  const content: string;
  export default content;
}

// For imports with ?inline query
declare module '*.svg?inline' {
  const content: string;
  export default content;
}