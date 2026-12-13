/** Ids of the commands the workbench defines. Use these rather than string literals. */
export const CommandIds = {
  showCommands: 'workbench.showCommands',
  quickOpen: 'workbench.quickOpen',
  toggleSidebar: 'view.toggleSidebar',
  togglePanel: 'view.togglePanel',
  toggleMaximizedPanel: 'view.toggleMaximizedPanel',
  showExplorer: 'view.showExplorer',
  showSearch: 'view.showSearch',
  showSourceControl: 'view.showSourceControl',
  showExtensions: 'view.showExtensions',
  toggleTerminal: 'terminal.toggle',
  nextTheme: 'preferences.nextTheme',
  togglePreview: 'editor.togglePreview',
  closeEditor: 'editor.close',
  closeAllEditors: 'editor.closeAll',
  nextEditor: 'editor.next',
  previousEditor: 'editor.previous',
  collapseFolders: 'explorer.collapseFolders',
  clearSearch: 'search.clear',
  revealActiveFile: 'explorer.revealActiveFile',
} as const

export type CommandId = (typeof CommandIds)[keyof typeof CommandIds]
