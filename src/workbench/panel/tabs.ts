import type { PanelTabId } from '@/state/layout'
import { CommandIds } from '../commandIds'

export const PANEL_TABS: readonly { id: PanelTabId; title: string }[] = [
  { id: 'problems', title: 'Problems' },
  { id: 'output', title: 'Output' },
  { id: 'terminal', title: 'Terminal' },
]

/** The panel header's clear button, for tabs that have one. */
export const PANEL_CLEAR_ACTIONS: Partial<Record<PanelTabId, { label: string; command: string }>> =
  {
    terminal: { label: 'Clear Terminal', command: CommandIds.clearTerminal },
    output: { label: 'Clear Output', command: CommandIds.clearOutput },
  }
