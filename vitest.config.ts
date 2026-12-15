import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

// Reuses the site's Vite config, so tests resolve `@/` imports and the
// `virtual:content` modules built from the real content files.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      include: ['src/**/*.test.{ts,tsx}', 'plugins/**/*.test.ts'],
      environment: 'node',
    },
  }),
)
