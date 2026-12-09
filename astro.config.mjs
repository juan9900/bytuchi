import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://bytuchi.com',
  devToolbar: { enabled: false },
  // Permite ver el servidor de desarrollo a través de túneles de ngrok
  server: { allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev'] },
});
