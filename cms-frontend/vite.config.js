import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
  ].filter(Boolean),
  esbuild: {
    drop: ['console', 'debugger'],
  },
  resolve: {},
  server: {
    port: 3000,
    host: true,
    open: true,
    fs: {
      allow: ['..'],
    }
  },
  build: {
    // Disable source maps in production for security
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          // React core and Emotion engines — combined to prevent circular initialization issues
          'vendor-react': [
            'react',
            'react-dom',
            'react-router-dom',
            '@emotion/react',
            '@emotion/styled',
          ],
          // MUI core components only (no icons)
          'vendor-mui-core': ['@mui/material'],
          // MUI icons — separate chunk, only loaded when pages use icons
          'vendor-mui-icons': ['@mui/icons-material'],
          // Recharts — only loaded on dashboard/analytics pages
          'vendor-recharts': ['recharts'],
          // Forms — only loaded on pages with forms
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
          // Utilities
          'vendor-utils': ['axios', 'react-hot-toast'],
        },
      },
    },
    // Raise limit since MUI core is inherently large
    chunkSizeWarningLimit: 350,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
}))
