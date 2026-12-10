import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';


const DEFAULT_SITE_URL = 'https://cd95-folio.github.io/mani-in-pasta';
const GH_PAGES_BASE = '/mani-in-pasta/';

/**
 * Meta tag con indirizzi assoluti (og:url, og:image): i social network non leggono gli indirizzi relativi.
 * VITE_SITE_URL = URL pubblico del sito (https://cd95-folio.github.io/mani-in-pasta), senza barra finale. Vedi .env.example.
 */
function metaAssoluti(siteUrl: string): Plugin {
  const site = siteUrl.replace(/\/+$/, '');
  return {
    name: 'mani-in-pasta-meta',
    transformIndexHtml(html) {
      if (!/^https:\/\//.test(site)) {
        console.warn('\n[Mani in Pasta] ATTENZIONE: VITE_SITE_URL non è impostato (https://…): og:image resta relativo e i social non lo leggono.\n');
      }
      let out = html.replaceAll('__OG_IMAGE__', `${site}/og-image-1200x630.png`);
      out = site ? out.replaceAll('__SITE_URL__', site) : out.replace(/^.*__SITE_URL__.*\n/m, '');
      return out;
    },
  };
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawBase = env.VITE_BASE_PATH || (command === 'build' ? GH_PAGES_BASE : '/');
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      metaAssoluti(siteUrl),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'favicon.ico', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'logo/*.svg'],
        manifest: {
          id: base,
          name: 'Mani in Pasta · Calcolatore Impasto e Ricette Tradizionali',
          short_name: 'ManiInPasta',
          description: 'Calcolatore Impasto e Ricette Tradizionali Gratis, solo ricette certificate. Pizza Napoletana Contemporanea, STG, Teglia Romana, Pinsa e Focacce con dosi 0.1g, idratazione e pianificazione.',
          theme_color: '#f6f4ee',
          background_color: '#f6f4ee',
          display: 'standalone',
          lang: 'it',
          categories: ['food', 'lifestyle', 'utilities'],
          start_url: base,
          scope: base,
          icons: [
            {
              src: `${base}pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}pwa-maskable-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: `${base}pwa-maskable-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
          runtimeCaching: [
            {
              // Foto delle ricette e anteprime video ospitate fuori dal dominio: subito dalla cache, aggiornate in background
              urlPattern: /^https:\/\/(images\.unsplash\.com|i\.ytimg\.com|upload\.wikimedia\.org)\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'recipe-images-cache',
                expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              // Foto delle ricette: scaricate una volta, poi sempre dalla cache del dispositivo
              urlPattern: ({ url }: { url: URL }) => url.origin === self.location.origin && url.pathname.includes('/foto/'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'foto-ricette-cache',
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              // Font del sito (stesso dominio): in cache dopo il primo uso
              urlPattern: ({ request }: { request: Request }) => request.destination === 'font',
              handler: 'CacheFirst',
              options: {
                cacheName: 'font-cache',
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': import.meta.dirname || path.resolve('.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
