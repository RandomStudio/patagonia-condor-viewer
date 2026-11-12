import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Listen on the local network (not just localhost) so the iPad can open the
  // dev server and the production preview over the same Wi-Fi.
  server: { host: true },
  preview: { host: true },
});
