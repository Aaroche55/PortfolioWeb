// Codicons by Microsoft, licensed CC-BY-4.0: https://github.com/microsoft/vscode-codicons
// Each import is compiled to `{ viewBox, body }` at build time (plugins/codicons.ts).
// Add an icon here before using it, so that only used icons are bundled.
import account from '@vscode/codicons/src/icons/account.svg?codicon'
import bell from '@vscode/codicons/src/icons/bell.svg?codicon'
import check from '@vscode/codicons/src/icons/check.svg?codicon'
import chevronDown from '@vscode/codicons/src/icons/chevron-down.svg?codicon'
import chevronRight from '@vscode/codicons/src/icons/chevron-right.svg?codicon'
import chevronUp from '@vscode/codicons/src/icons/chevron-up.svg?codicon'
import close from '@vscode/codicons/src/icons/close.svg?codicon'
import code from '@vscode/codicons/src/icons/code.svg?codicon'
import ellipsis from '@vscode/codicons/src/icons/ellipsis.svg?codicon'
import error from '@vscode/codicons/src/icons/error.svg?codicon'
import extensions from '@vscode/codicons/src/icons/extensions.svg?codicon'
import files from '@vscode/codicons/src/icons/files.svg?codicon'
import gitBranch from '@vscode/codicons/src/icons/git-branch.svg?codicon'
import info from '@vscode/codicons/src/icons/info.svg?codicon'
import layoutPanel from '@vscode/codicons/src/icons/layout-panel.svg?codicon'
import layoutPanelOff from '@vscode/codicons/src/icons/layout-panel-off.svg?codicon'
import layoutSidebarLeft from '@vscode/codicons/src/icons/layout-sidebar-left.svg?codicon'
import layoutSidebarLeftOff from '@vscode/codicons/src/icons/layout-sidebar-left-off.svg?codicon'
import paintcan from '@vscode/codicons/src/icons/paintcan.svg?codicon'
import search from '@vscode/codicons/src/icons/search.svg?codicon'
import settingsGear from '@vscode/codicons/src/icons/settings-gear.svg?codicon'
import sourceControl from '@vscode/codicons/src/icons/source-control.svg?codicon'
import terminal from '@vscode/codicons/src/icons/terminal.svg?codicon'
import warning from '@vscode/codicons/src/icons/warning.svg?codicon'

export const icons = {
  account,
  bell,
  check,
  'chevron-down': chevronDown,
  'chevron-right': chevronRight,
  'chevron-up': chevronUp,
  close,
  code,
  ellipsis,
  error,
  extensions,
  files,
  'git-branch': gitBranch,
  info,
  'layout-panel': layoutPanel,
  'layout-panel-off': layoutPanelOff,
  'layout-sidebar-left': layoutSidebarLeft,
  'layout-sidebar-left-off': layoutSidebarLeftOff,
  paintcan,
  search,
  'settings-gear': settingsGear,
  'source-control': sourceControl,
  terminal,
  warning,
}

export type IconName = keyof typeof icons
