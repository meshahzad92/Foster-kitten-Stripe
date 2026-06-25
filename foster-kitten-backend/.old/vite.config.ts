import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import tsconfigPaths from 'vite-tsconfig-paths';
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
      }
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
          // Simplify chunking to avoid issues
          manualChunks: {
            'vendor': [
              'react', 
              'react-dom', 
              'react-router-dom', 
              'framer-motion'
            ],
            'firebase': [
              'firebase/app', 
              'firebase/auth', 
              'firebase/firestore',
              'firebase/storage',
              'firebase/functions'
            ]
          }
        }
      }
    }
  };
});