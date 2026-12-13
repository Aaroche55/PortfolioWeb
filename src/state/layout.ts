import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { clamp } from '@/lib/math'

export type SidebarViewId = 'explorer' | 'search' | 'scm' | 'extensions'
export type PanelTabId = 'problems' | 'output' | 'terminal'

export const SIDEBAR_SIZE = { min: 180, default: 260, max: 640 } as const
export const PANEL_SIZE = { min: 110, default: 240 } as const

interface LayoutState {
  sidebarVisible: boolean
  sidebarView: SidebarViewId
  sidebarWidth: number
  panelVisible: boolean
  panelTab: PanelTabId
  panelHeight: number
  panelMaximized: boolean
}

interface LayoutActions {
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

const initialState: LayoutState = {
  sidebarVisible: true,
  sidebarView: 'explorer',
  sidebarWidth: SIDEBAR_SIZE.default,
  panelVisible: true,
  panelTab: 'terminal',
  panelHeight: PANEL_SIZE.default,
  panelMaximized: false,
}

export const useLayout = create<LayoutState & LayoutActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      toggleSidebar: (visible = !get().sidebarVisible) => set({ sidebarVisible: visible }),

      openView: (view) => set({ sidebarView: view, sidebarVisible: true }),

      toggleView: (view) => {
        const { sidebarVisible, sidebarView } = get()
        if (sidebarVisible && sidebarView === view) set({ sidebarVisible: false })
        else set({ sidebarView: view, sidebarVisible: true })
      },

      setSidebarWidth: (width) =>
        set({ sidebarWidth: clamp(Math.round(width), SIDEBAR_SIZE.min, SIDEBAR_SIZE.max) }),

      togglePanel: (visible = !get().panelVisible) =>
        set((state) => ({
          panelVisible: visible,
          panelMaximized: visible && state.panelMaximized,
        })),

      openPanelTab: (tab) => set({ panelTab: tab, panelVisible: true }),

      togglePanelTab: (tab) => {
        const { panelVisible, panelTab } = get()
        if (panelVisible && panelTab === tab) get().togglePanel(false)
        else get().openPanelTab(tab)
      },

      setPanelHeight: (height) =>
        set({ panelHeight: Math.max(PANEL_SIZE.min, Math.round(height)) }),

      togglePanelMaximized: () =>
        set((state) => ({ panelMaximized: !state.panelMaximized, panelVisible: true })),
    }),
    {
      name: 'ar.layout',
      version: 1,
      partialize: (state): LayoutState => ({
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
