import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { APP_NAME } from './src/config'

export default defineConfig({
  base: './', // GitHub Pages の /リポジトリ名/ 以下でも配信できる
  plugins: [
    react(),
    {
      name: 'app-title',
      transformIndexHtml(html) {
        const title = APP_NAME.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
        return html.replace('__APP_NAME__', () => title)
      },
    },
  ],
  // 開発中の初回相談で依存の再最適化による全画面リロードを防ぐ。
  // ブラウザが Worker を取得するのは相談を実行した後だけ。
  optimizeDeps: { include: ['@mlc-ai/web-llm'] },
  // 行き先や写真の出典を更新しても、アプリ本体はブラウザのキャッシュを再利用できるようにする。
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/rail/lines.json')) return 'lines'
          if (id.endsWith('/rail/stations-east.json')) return 'stations-east'
          if (id.endsWith('/rail/stations-west.json')) return 'stations-west'
          if (id.endsWith('/rail/places.json')) return 'places'
          if (id.includes('/src/data/photos') && id.endsWith('.json')) return 'photo-credits'
          if (id.includes('/src/data/') && id.endsWith('.json')) return 'catalog'
        },
      },
    },
  },
  worker: { format: 'es' },
})
