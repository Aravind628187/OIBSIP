import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  const apiPort = process.env.API_PORT || process.env.VITE_API_PORT || '5000';
  const apiTarget = process.env.VITE_API_URL || `http://localhost:${apiPort}`;
  const proxy = {
    '/api': { target: apiTarget, changeOrigin: true },
    '/socket.io': { target: apiTarget, ws: true, changeOrigin: true },
  };

  return {
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: Number(process.env.CLIENT_PORT) || 5173,
    strictPort: false,
    proxy,
  },
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.CLIENT_PORT) || 4173,
    strictPort: true,
    proxy,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          charts: ['recharts'],
          vendor: ['axios', 'lucide-react', 'react-hot-toast'],
        },
      },
    },
  },
  };
});
