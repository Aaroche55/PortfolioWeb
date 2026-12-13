import type { Plugin } from 'vite'

/**
 * Adds `<link rel="preload">` for the main UI font, so text renders in Inter
 * straight away rather than swapping in later. The font's hashed file name is
 * only known once the bundle exists, hence a plugin.
 */
export function preloadFonts(patterns: RegExp[]): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, context) {
        const files = Object.keys(context.bundle ?? {}).filter((file) =>
          patterns.some((pattern) => pattern.test(file)),
        )
        return files.map((file) => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            href: `/${file}`,
            as: 'font',
            type: 'font/woff2',
            crossorigin: '',
          },
          injectTo: 'head' as const,
        }))
      },
    },
  }
}
