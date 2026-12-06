import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|react-router)/,
            },
            {
              name: 'motion-vendor',
              test: /node_modules[\\/]framer-motion/,
            },
            {
              name: 'gsap-vendor',
              test: /node_modules[\\/](gsap|lenis)/,
            },
            {
              name: 'three-vendor',
              test: /node_modules[\\/](three|@react-three[\\/]fiber)/,
            },
          ],
        },
      },
    },
  },
});
