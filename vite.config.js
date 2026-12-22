import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import { VitePWA } from 'vite-plugin-pwa'
import { setupLocalCompiler } from './vite.compiler.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  worker: {
    format: 'es',
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: 'all',
  },
  plugins: [
    react(),
    {
      name: 'c-compiler-local',
      configureServer(server) {
        setupLocalCompiler(server)
      }
    },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: '42 Prep',
        short_name: '42 Prep',
        description: 'Prepara tu examen de 42 con ejercicios, memorización y simulacros',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        /* Monaco y Firebase NO se precachean.
         *
         * Medido en el build: el service worker precacheaba 5,84 MB en la
         * primera visita, y 3,23 MB de ellos eran estos dos —Monaco 2340 KB,
         * Firebase 892 KB—. El trabajo de sacarlos de la carga inicial de
         * cada ruta no servía de mucho si el SW se los bajaba igual medio
         * segundo después.
         *
         * Y no es un recorte del modo sin conexión, porque **ninguno de los
         * dos funciona sin conexión**: compilar va contra `/api/compile-local`,
         * Judge0 o Wandbox, y sincronizar contra Firestore. Precachear 2,3 MB
         * de editor para usarlo sin red es precachear un editor que no puede
         * compilar.
         *
         * three.js SÍ se queda: el visor de `/fundamentos` dibuja igual sin
         * red, así que ahí el precacheo compra algo de verdad.
         *
         * Con `CacheFirst` siguen quedándose guardados la primera vez que se
         * usan, que es cuando se sabe que hacen falta. */
        globIgnores: ['**/monaco-*.js', '**/firebase-*.js', '**/videos/**'],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/(monaco|firebase)-[\w-]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pesos-pesados',
              expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 180 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/models\/.*\.glb$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'palacio-3d-modelos',
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/mnemonics\/.*\.(?:png|webp|jpg|jpeg)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'mnemotecnicos-img',
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com)\/npm\/@yowasp\/clang@.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'clang-wasm-compiler',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 180 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Antes todo salía en un solo archivo de ~3,4 MB: la primera visita tenía
    // que descargar Monaco, three.js y Firebase antes de pintar nada, incluso
    // para abrir la portada. Separados, el navegador los cachea por separado y
    // un cambio en el código de la app no invalida los 2 MB de dependencias.
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // El helper de precarga de Vite lo comparten todos los trozos. Si se
          // queda dentro del de Monaco, el entry tiene que importar ese trozo
          // para usarlo y la portada se descarga 2,3 MB de editor sin querer.
          if (id.includes('vite/preload-helper')) return 'vite-helper'
          // El barril que importa los 56 de forma estática, en su propio
          // trozo. Sin esto Rollup lo sube al chunk de ENTRADA por ser
          // compartido entre varias rutas perezosas, y entonces la portada
          // —que solo cuenta cuántos hay por nivel— se descarga los 590 KB de
          // `campayoMetodo`, `gdbSteps`, `trampas`...
          //
          // Los ejercicios en sí YA NO se agrupan: `cargarEjercicio.js` los
          // pide de uno en uno, y meterlos todos en un trozo hacía que pedir
          // `ft_atoi` descargara los 56 igual. Rollup les da un trozo a cada
          // uno, de unos 9 KB.
          if (id.endsWith('/src/data/index.js')) return 'ejercicios'
          if (!id.includes('node_modules')) return
          if (id.includes('monaco-editor')) return 'monaco'
          if (id.includes('three')) return 'three'
          if (id.includes('firebase') || id.includes('@firebase')) return 'firebase'
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion'
          if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) return 'react'
        },
      },
    },
  },
})
