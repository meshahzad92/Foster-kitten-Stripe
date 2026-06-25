/**
 * Lazy-loaded Markdown viewer
 * This reduces initial bundle size by loading react-markdown only when needed
 */

import React, { lazy, Suspense } from 'react';
import { Skeleton, Box } from '@mui/material';

// Props interface for the markdown viewer
interface MarkdownViewerProps {
  content: string;
  className?: string;
}

// Lazy load the actual markdown component
const MarkdownComponent = lazy(() => 
  import('react-markdown').then(module => ({
    default: module.default
  }))
);

// Loading skeleton for markdown content
const MarkdownSkeleton = () => (
  <Box sx={{ p: 2 }}>
    <Skeleton variant="text" width="80%" height={24} />
    <Skeleton variant="text" width="100%" height={20} sx={{ mt: 1 }} />
    <Skeleton variant="text" width="95%" height={20} />
    <Skeleton variant="text" width="90%" height={20} />
    <Skeleton variant="text" width="70%" height={20} sx={{ mt: 2 }} />
  </Box>
);

export const MarkdownViewerLazy: React.FC<MarkdownViewerProps> = ({ 
  content, 
  className 
}) => {
  return (
    <Suspense fallback={<MarkdownSkeleton />}>
      <MarkdownComponent>{content}</MarkdownComponent>
    </Suspense>
  );
};

// Enhanced props for complex markdown with plugins and components
interface MarkdownViewerAdvancedProps extends MarkdownViewerProps {
  components?: any;
  remarkPlugins?: any[];
  rehypePlugins?: any[];
}

// For more complex markdown with plugins and custom components
export const createLazyMarkdownViewer = () => {
  const LazyMarkdownWithPlugins = lazy(async () => {
    const [
      { default: ReactMarkdown },
      { default: remarkGfm },
      { default: rehypeSanitize }
    ] = await Promise.all([
      import('react-markdown'),
      import('remark-gfm'),
      import('rehype-sanitize')
    ]);

    return {
      default: ({ 
        content, 
        className, 
        components, 
        remarkPlugins = [remarkGfm], 
        rehypePlugins = [rehypeSanitize] 
      }: MarkdownViewerAdvancedProps) => (
        <ReactMarkdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          components={components}
        >
          {content}
        </ReactMarkdown>
      )
    };
  });

  return (props: MarkdownViewerAdvancedProps) => (
    <Suspense fallback={<MarkdownSkeleton />}>
      <LazyMarkdownWithPlugins {...props} />
    </Suspense>
  );
};

export default MarkdownViewerLazy;