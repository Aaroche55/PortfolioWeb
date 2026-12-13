import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { clamp } from '@/lib/math'

export type SidebarViewId = 'explorer' | 'search' | 'scm' | 'extensions'
export type PanelTabId = 'problems' | 'output' | 'terminal'

/**
 * - `desktop` (1024px and wider): the full editor layout.
 * - `tablet` (768–1023px): the sidebar floats over the editor and the panel starts closed.
 * - `mobile` (below 768px): a single editor, with a drawer and a bottom sheet.
 */
export type Viewport = 'desktop' | 'tablet' | 'mobile'

export const SIDEBAR_SIZE = { min: 180, default: 260, max: 640 } as const
export const PANEL_SIZE = { min: 110, default: 240 } as const

/** Saved between visits. These describe the desktop layout. */
interface PersistedLayout {
  sidebarVisible: boolean
  sidebarView: SidebarViewId
  sidebarWidth: number
  panelVisible: boolean
  panelTab: PanelTabId
  panelHeight: number
  panelMaximized: boolean
}

/**
 * Not saved. On smaller screens the sidebar is a drawer and the panel is
 * closed by default, without overwriting the desktop preferences above.
 */
interface TransientLayout {
  viewport: Viewport
  drawerOpen: boolean
  compactPanelOpen: boolean
}

interface LayoutActions {
  setViewport: (viewport: Viewport) => void
  toggleSidebar: (visible?: boolean) => void
  /** Shows a sidebar view, opening the sidebar if needed. */
  openView: (view: SidebarViewId) => void
  /** Activity bar behaviour: clicking the active view hides the sidebar. */
  toggleView: (view: SidebarViewId) => void
  setSidebarWidth: (width: number) => void

  togglePanel: (visible?: boolean) => void
  openPanelTab: (tab: PanelTabId) => void
  /** Shows the tab, or hides the panel if that tab is already showing. */
  togglePanelTab: (tab: PanelTabId) => void
  setPanelHeight: (height: number) => void
  togglePanelMaximized: () => void
}

type LayoutStore = PersistedLayout & TransientLayout & LayoutActions

/** Whether the sidebar (or, on smaller screens, the drawer) is showing. */
export function selectSidebarOpen(state: PersistedLayout & TransientLayout): boolean {
  return state.viewport === 'desktop' ? state.sidebarVisible : state.drawerOpen
}

/** Whether the panel (or, on mobile, the bottom sheet) is showing. */
export function selectPanelOpen(state: PersistedLayout & TransientLayout): boolean {
  return state.viewport === 'desktop' ? state.panelVisible : state.compactPanelOpen
}

const initialState: PersistedLayout & TransientLayout = {
  sidebarVisible: true,
  sidebarView: 'explorer',
  sidebarWidth: SIDEBAR_SIZE.default,
  panelVisible: true,
  panelTab: 'terminal',
  panelHeight: PANEL_SIZE.default,
  panelMaximized: false,
  viewport: 'desktop',
  drawerOpen: false,
  compactPanelOpen: false,
}

export const useLayout = create<LayoutStore>()(
  persist(
    (set, get) => {
      const setSidebarOpen = (open: boolean) =>
        set(get().viewport === 'desktop' ? { sidebarVisible: open } : { drawerOpen: open })

      const setPanelOpen = (open: boolean) =>
        set((state) =>
          state.viewport === 'desktop'
            ? { panelVisible: open, panelMaximized: open && state.panelMaximized }
            : { compactPanelOpen: open },
        )

      return {
        ...initialState,

        setViewport: (viewport) =>
          set((state) =>
            state.viewport === viewport
              ? state
              : { viewport, drawerOpen: false, compactPanelOpen: false },
          ),

        toggleSidebar: (visible = !selectSidebarOpen(get())) => setSidebarOpen(visible),

        openView: (view) => {
          set({ sidebarView: view })
          setSidebarOpen(true)
        },

        toggleView: (view) => {
          const state = get()
          if (selectSidebarOpen(state) && state.sidebarView === view) setSidebarOpen(false)
          else state.openView(view)
        },

        setSidebarWidth: (width) =>
          set({ sidebarWidth: clamp(Math.round(width), SIDEBAR_SIZE.min, SIDEBAR_SIZE.max) }),

        togglePanel: (visible = !selectPanelOpen(get())) => setPanelOpen(visible),

        openPanelTab: (tab) => {
          set({ panelTab: tab })
          setPanelOpen(true)
        },

        togglePanelTab: (tab) => {
          const state = get()
          if (selectPanelOpen(state) && state.panelTab === tab) setPanelOpen(false)
          else state.openPanelTab(tab)
        },

        setPanelHeight: (height) =>
          set({ panelHeight: Math.max(PANEL_SIZE.min, Math.round(height)) }),

        togglePanelMaximized: () => {
          set((state) => ({ panelMaximized: !state.panelMaximized }))
          setPanelOpen(true)
        },
      }
    },
    {
      name: 'ar.layout',
      version: 1,
      partialize: (state): PersistedLayout => ({
        sidebarVisible: state.sidebarVisible,
        sidebarView: state.sidebarView,
        sidebarWidth: state.sidebarWidth,
        panelVisible: state.panelVisible,
        panelTab: state.panelTab,
        panelHeight: state.panelHeight,
        panelMaximized: state.panelMaximized,
      }),
    },
  ),
)

const MOBILE_QUERY = '(max-width: 767px)'
const TABLET_QUERY = '(max-width: 1023px)'

function currentViewport(): Viewport {
  if (matchMedia(MOBILE_QUERY).matches) return 'mobile'
  if (matchMedia(TABLET_QUERY).matches) return 'tablet'
  return 'desktop'
}

/** Keeps `viewport` in step with the window size. Call before the first render. */
export function installViewport(): () => void {
  const update = () => useLayout.getState().setViewport(currentViewport())
  update()
  const queries = [matchMedia(MOBILE_QUERY), matchMedia(TABLET_QUERY)]
  queries.forEach((query) => query.addEventListener('change', update))
  return () => queries.forEach((query) => query.removeEventListener('change', update))
}
