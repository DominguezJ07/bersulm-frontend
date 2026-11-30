import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

const firebaseFields = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
}

function firebaseMessagingWorker(config) {
  const fileName = 'firebase-messaging-sw.js'
  const template = new URL(`public/${fileName}`, import.meta.url)
  const getSource = () => readFileSync(template, 'utf8').replace(
    '/* firebase-config */ null',
    () => JSON.stringify(config),
  )

  return {
    name: 'firebase-messaging-worker',
    configureServer(server) {
      server.middlewares.use(`/${fileName}`, (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
        res.end(getSource())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName, source: getSource() })
    },
  }
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_FIREBASE_')
  const missingVariables = [...Object.values(firebaseFields), 'VITE_FIREBASE_VAPID_KEY']
    .filter((key) => !env[key]?.trim())
  const appConfig = missingVariables.length ? null : Object.fromEntries(
    Object.entries(firebaseFields).map(([field, key]) => [field, env[key].trim()]),
  )

  if (command === 'build' && missingVariables.length) {
    console.warn(`[Firebase] Las notificaciones push requieren estas variables: ${missingVariables.join(', ')}.`)
  }

  return {
  plugins: [
    react(),
    tailwindcss(),
    firebaseMessagingWorker(appConfig),
  ],
  define: {
    __FIREBASE_MESSAGING_CONFIG__: JSON.stringify({
      appConfig,
      vapidKey: env.VITE_FIREBASE_VAPID_KEY?.trim() ?? '',
      missingVariables,
    }),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('src', import.meta.url)),
    },
    tsconfigPaths: true,
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        ws: true,
      },
    },
  },
  }
})
