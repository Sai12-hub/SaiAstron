import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/* The API is a separate project (astron-portal-backend). In development Vite
   proxies /api to it so the browser talks to a single origin — no CORS
   preflight, and the same relative URLs work in production behind a reverse
   proxy. Point VITE_API_PROXY_TARGET elsewhere if the API runs on another
   host/port. */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:4000';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
    },
  };
});
