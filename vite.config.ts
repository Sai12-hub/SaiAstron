import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/* Astron ADMIN panel — its own app on its own URL (port 5174).
   /api is proxied to the separate admin API (code/admin-backend, 4100),
   so the browser sees one origin and the httpOnly admin cookie just works. */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:4100';

  return {
    plugins: [react()],
    server: {
      port: 5174,
      strictPort: true,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
      },
    },
    preview: { port: 5174 },
    build: { outDir: 'dist' },
  };
});
