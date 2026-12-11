import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { cougarSeoPlugin } from './src/seo/vite-plugin.ts'

export default defineConfig({
  plugins: [react(), cougarSeoPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
})
