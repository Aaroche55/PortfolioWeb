/// <reference types="vite/client" />

/** See plugins/codicons.ts. */
declare module '*.svg?codicon' {
  const icon: { viewBox: string; body: string }
  export default icon
}
