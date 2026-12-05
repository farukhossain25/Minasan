import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import minasanOfflinePwa from './vite-plugin-offline';

export default defineConfig({
  plugins: [react(), minasanOfflinePwa()],
  server: { host: '0.0.0.0', port: 5173, allowedHosts: true },
  preview: { host: '0.0.0.0', port: 4173, allowedHosts: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('src/data/lessons')) return 'lessons';
          if (id.includes('@supabase')) return 'supabase';
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('node_modules')) return 'vendor';
          return undefined;
        },
      },
    },
  },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.js', testTimeout: 15000 },
});
