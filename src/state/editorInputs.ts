import { fileCapabilities, getFile } from '@/vfs'

/**
 * Anything that can be open in an editor tab: a portfolio file, or a
 * "virtual" page that isn't a file, like the Welcome tab. Virtual paths start
 * with `@` so they can never collide with a file.
 */
export const WELCOME_PATH = '@welcome'

interface VirtualEditor {
  name: string
  title: string
  route: string
}

const VIRTUAL_EDITORS: Record<string, VirtualEditor> = {
  [WELCOME_PATH]: { name: 'Welcome', title: 'Welcome', route: '/welcome' },
}

export interface EditorInput {
  path: string
  name: string
  title: string
  route: string
  /** Parent folder, or `''`. Always `''` for virtual editors. */
  dir: string
  /** Language shown in the status bar. Virtual editors have none. */
  language?: string
  virtual: boolean
  capabilities: { preview: boolean; source: boolean }
}

export function describeInput(path: string): EditorInput | undefined {
  const virtual = VIRTUAL_EDITORS[path]
  if (virtual) {
    return {
      path,
      ...virtual,
      dir: '',
      virtual: true,
      capabilities: { preview: true, source: false },
    }
  }
  const file = getFile(path)
  if (!file) return undefined
  return {
    path,
    name: file.name,
    title: file.title,
    route: file.route,
    dir: file.dir,
    language: file.language,
    virtual: false,
    capabilities: fileCapabilities(file),
  }
}

/** The virtual editor at a URL, e.g. `/welcome`. */
export function resolveVirtualRoute(pathname: string): string | undefined {
  const route = pathname.replace(/\/+$/, '') || '/'
  return Object.entries(VIRTUAL_EDITORS).find(([, editor]) => editor.route === route)?.[0]
}
