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
      include: ['react', 'react-dom'],
    },
    build: {
      sourcemap: !isProduction,
      minify: isProduction ? 'esbuild' : false, // Keep using esbuild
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
          manualChunks: {
            // Core React and routing
            'react-vendor': [
              'react', 
              'react-dom', 
              'react-router-dom'
            ],
            
            // Material UI (largest UI dependency ~500KB)
            'mui': [
              '@mui/material',
              '@mui/icons-material', 
              '@mui/x-date-pickers',
              '@emotion/react',
              '@emotion/styled'
            ],
            
            // Charts (heavy and not always needed ~300KB)
            'charts': [
              'recharts'
            ],
            
            // Forms and validation
            'forms': [
              'react-hook-form',
              '@hookform/resolvers',
              'zod'
            ],
            
            // Animation and utilities
            'utils': [
              'framer-motion',
              'date-fns',
              'lodash'
            ],
            
            // Firebase - split into granular chunks for better caching
            'firebase-core': [
              'firebase/app'
            ],
            'firebase-auth': [
              'firebase/auth'
            ],
            'firebase-firestore': [
              'firebase/firestore'
            ],
            'firebase-storage': [
              'firebase/storage'
            ],
            'firebase-functions': [
              'firebase/functions'
            ]
          }
        }
      }
    }
  };
});