import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev mode, /api and /images are forwarded to the Express server.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
      '/images': 'http://localhost:5000',
    },
  },
});
