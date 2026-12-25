import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { createBookSearchProxyMiddleware } from './server/book-search-middleware.ts'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

function bookSearchProxyPlugin(): Plugin {
  return {
    name: 'book-search-proxy',
    configureServer(server) {
      const env = loadEnv(server.config.mode, rootDir, '')
      server.middlewares.use(
        createBookSearchProxyMiddleware(() => env.KAKAO_REST_API_KEY ?? ''),
      )
    },
    configurePreviewServer(server) {
      const env = loadEnv(server.config.mode, rootDir, '')
      server.middlewares.use(
        createBookSearchProxyMiddleware(() => env.KAKAO_REST_API_KEY ?? ''),
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), bookSearchProxyPlugin()],
  // 유형이 누락된 /assets 응답을 캐시한 브라우저도 새 URL로 모듈을 받게 한다.
  build: { assetsDir: 'static' },
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
})
