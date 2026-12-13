import { fileURLToPath, URL } from 'node:url'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { codicons } from './plugins/codicons.ts'
import { content } from './plugins/content/index.ts'
import { preloadFonts } from './plugins/preloadFonts.ts'

export default defineConfig({
  base: '/',
  plugins: [
    codicons(),
    content({ dir: 'src/content' }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    preloadFonts([/inter-latin-wght-normal-[\w-]+\.woff2$/]),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
