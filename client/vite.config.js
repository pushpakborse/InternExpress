import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Forward API calls to Express so the browser sees a single origin.
    proxy: {
      '/api': 'http://127.0.0.1:5000',
    },
  },
});
