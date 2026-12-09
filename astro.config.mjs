import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://bytuchi.com',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
  // Permite ver el servidor de desarrollo a través de túneles de ngrok
  server: { allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev'] },
});
