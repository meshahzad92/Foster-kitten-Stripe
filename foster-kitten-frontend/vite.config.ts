import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import tsconfigPaths from 'vite-tsconfig-paths';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';

export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production';

  return {
    plugins: [
      react(),
      svgr({
        svgrOptions: {
          ref: true,
          typescript: false,
          plugins: ['@svgr/plugin-jsx'],
          jsx: {
            babelConfig: {
              plugins: ['@svgr/plugin-jsx']
            }
          }
        },
        esbuildOptions: undefined
      }),
      tsconfigPaths(),
      {
        name: 'custome markdown loader',
        transform(code, id) {
          // Only process .md files
          if (!id.endsWith('.md')) {
            return null;
          }
          
          // Return the content of the file as a string
          const content = fs.readFileSync(id, 'utf-8');
          return `export default ${JSON.stringify(content)};`;
        }
      },
      {
        name: 'generate-manifest',
        apply: 'build',
        buildEnd() {
          const manifestTemplate = JSON.parse(fs.readFileSync('./public/manifest.template.json', 'utf8'));
          manifestTemplate.start_url = isProduction ? "/" : "/";
          fs.writeFileSync('./public/manifest.json', JSON.stringify(manifestTemplate, null, 2));
        }
      },
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'public',
        filename: 'sw.js',
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'assets/images/*.svg', 'icons/*.png'],
        manifest: false, // We're using our custom manifest.json
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp}'],
          maximumFileSizeToCacheInBytes: 3000000, // 3MB
        }
      })
    ],
    resolve: {
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.svg', '.md'], // Add .md extension
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "@components": path.resolve(__dirname, "./src/components"),
        "@features": path.resolve(__dirname, "./src/features"),
        "@services": path.resolve(__dirname, "./src/services"),
        "@utils": path.resolve(__dirname, "./src/utils"),
        "@types": path.resolve(__dirname, "./src/types")
      },
      dedupe: ['react', 'react-dom'] // Keep this to prevent duplicate React instances
    },
    base: isProduction ? '/' : '/',
    optimizeDeps: {
      include: [
        'react', 
        'react-dom',
        '@mui/material',
        '@mui/utils',
        'react-is'
      ],
      exclude: []
    },
    build: {
      sourcemap: !isProduction,
      minify: isProduction ? 'terser' : false, // Use terser for better minification
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
          pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.trace'],
          passes: 2
        },
        mangle: {
          safari10: true
        },
        format: {
          comments: false
        }
      },
      // Adjust chunk size warning
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        onwarn(warning, warn) {
          if (warning.code === 'CIRCULAR_DEPENDENCY') {
            console.warn('Circular dependency found:', warning.message);
          } else {
            warn(warning);
          }
        },
        output: {
          // Enhanced chunking for better performance
          manualChunks(id) {
            // Core vendor chunk - minimal dependencies for initial load
            if (id.includes('react-router-dom')) {
              return 'router';
            }
            if (id.includes('react') || id.includes('react-dom')) {
              return 'react-core';
            }
            
            // Material UI - split into smaller chunks
            if (id.includes('@mui/icons-material')) {
              return 'mui-icons';
            }
            if (id.includes('@mui/x-date-pickers')) {
              return 'mui-date';
            }
            if (id.includes('@mui/material')) {
              return 'mui-core';
            }
            if (id.includes('@emotion')) {
              return 'emotion';
            }
            
            // Heavy visualizations
            if (id.includes('recharts')) {
              return 'charts';
            }
            
            // Forms - only loaded when needed
            if (id.includes('react-hook-form') || id.includes('@hookform') || id.includes('zod')) {
              return 'forms';
            }
            
            // Utilities and animations
            if (id.includes('framer-motion')) {
              return 'animation';
            }
            if (id.includes('date-fns')) {
              return 'date-utils';
            }
            if (id.includes('lodash')) {
              return 'lodash';
            }
            
            // Firebase - more granular splitting
            if (id.includes('firebase/app')) {
              return 'firebase-app';
            }
            if (id.includes('firebase/auth')) {
              return 'firebase-auth';
            }
            if (id.includes('firebase/firestore')) {
              return 'firebase-firestore';
            }
            if (id.includes('firebase/storage')) {
              return 'firebase-storage';
            }
            if (id.includes('firebase/functions')) {
              return 'firebase-functions';
            }
            
            // Payment processing
            if (id.includes('stripe')) {
              return 'stripe';
            }
            
            // Markdown and text processing
            if (id.includes('react-markdown') || id.includes('remark') || id.includes('rehype')) {
              return 'markdown';
            }
            
            // Everything in node_modules that hasn't been caught
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          },
          // Use content hash for better caching
          entryFileNames: 'assets/[name].[hash].js',
          chunkFileNames: 'assets/[name].[hash].js',
          assetFileNames: 'assets/[name].[hash].[ext]'
        }
      }
    }
  };
});