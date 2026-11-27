import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { readCachedTheme, applyThemeForMode } from './lib/applyTheme'
import App from './App'
import './index.css'

const CHUNK_RELOAD_KEY = 'bersulm_chunk_reload'

window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault()
  if (!sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
    sessionStorage.setItem(CHUNK_RELOAD_KEY, 'true')
    window.location.reload()
  }
})

if (document.readyState === 'complete') {
  sessionStorage.removeItem(CHUNK_RELOAD_KEY)
} else {
  window.addEventListener('load', () => {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY)
  })
}

const THEME_KEY = 'bersulm_theme'
const savedTheme = localStorage.getItem(THEME_KEY)
if (savedTheme === 'light') {
  document.documentElement.classList.add('light-mode')
}

const cached = readCachedTheme()
if (cached && cached.key !== 'original') {
  applyThemeForMode(cached)
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = (error as { response?: { status?: number } })?.response?.status
        if (status === 401 || status === 403 || status === 404) return false
        return failureCount < 2
      },
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
          },
        }}
      />
    </QueryClientProvider>
  </StrictMode>,
)
