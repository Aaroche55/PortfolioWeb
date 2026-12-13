// Codicons by Microsoft, licensed CC-BY-4.0: https://github.com/microsoft/vscode-codicons
// Each import is compiled to `{ viewBox, body }` at build time (plugins/codicons.ts).
// Add an icon here before using it, so that only used icons are bundled.
import account from '@vscode/codicons/src/icons/account.svg?codicon'
import bell from '@vscode/codicons/src/icons/bell.svg?codicon'
import book from '@vscode/codicons/src/icons/book.svg?codicon'
import briefcase from '@vscode/codicons/src/icons/briefcase.svg?codicon'
import calendar from '@vscode/codicons/src/icons/calendar.svg?codicon'
import check from '@vscode/codicons/src/icons/check.svg?codicon'
import chevronDown from '@vscode/codicons/src/icons/chevron-down.svg?codicon'
import chevronRight from '@vscode/codicons/src/icons/chevron-right.svg?codicon'
import chevronUp from '@vscode/codicons/src/icons/chevron-up.svg?codicon'
import close from '@vscode/codicons/src/icons/close.svg?codicon'
import code from '@vscode/codicons/src/icons/code.svg?codicon'
import collapseAll from '@vscode/codicons/src/icons/collapse-all.svg?codicon'
import ellipsis from '@vscode/codicons/src/icons/ellipsis.svg?codicon'
import error from '@vscode/codicons/src/icons/error.svg?codicon'
import extensions from '@vscode/codicons/src/icons/extensions.svg?codicon'
import file from '@vscode/codicons/src/icons/file.svg?codicon'
import filePdf from '@vscode/codicons/src/icons/file-pdf.svg?codicon'
import files from '@vscode/codicons/src/icons/files.svg?codicon'
import folder from '@vscode/codicons/src/icons/folder.svg?codicon'
import folderOpened from '@vscode/codicons/src/icons/folder-opened.svg?codicon'
import gitBranch from '@vscode/codicons/src/icons/git-branch.svg?codicon'
import github from '@vscode/codicons/src/icons/github.svg?codicon'
import info from '@vscode/codicons/src/icons/info.svg?codicon'
import json from '@vscode/codicons/src/icons/json.svg?codicon'
import layoutPanel from '@vscode/codicons/src/icons/layout-panel.svg?codicon'
import layoutPanelOff from '@vscode/codicons/src/icons/layout-panel-off.svg?codicon'
import layoutSidebarLeft from '@vscode/codicons/src/icons/layout-sidebar-left.svg?codicon'
import layoutSidebarLeftOff from '@vscode/codicons/src/icons/layout-sidebar-left-off.svg?codicon'
import library from '@vscode/codicons/src/icons/library.svg?codicon'
import linkExternal from '@vscode/codicons/src/icons/link-external.svg?codicon'
import location from '@vscode/codicons/src/icons/location.svg?codicon'
import markdown from '@vscode/codicons/src/icons/markdown.svg?codicon'
import mortarBoard from '@vscode/codicons/src/icons/mortar-board.svg?codicon'
import openPreview from '@vscode/codicons/src/icons/open-preview.svg?codicon'
import packageIcon from '@vscode/codicons/src/icons/package.svg?codicon'
import paintcan from '@vscode/codicons/src/icons/paintcan.svg?codicon'
import refresh from '@vscode/codicons/src/icons/refresh.svg?codicon'
import search from '@vscode/codicons/src/icons/search.svg?codicon'
import settingsGear from '@vscode/codicons/src/icons/settings-gear.svg?codicon'
import sourceControl from '@vscode/codicons/src/icons/source-control.svg?codicon'
import terminal from '@vscode/codicons/src/icons/terminal.svg?codicon'
import terminalBash from '@vscode/codicons/src/icons/terminal-bash.svg?codicon'
import verified from '@vscode/codicons/src/icons/verified.svg?codicon'
import warning from '@vscode/codicons/src/icons/warning.svg?codicon'

export const icons = {
  account,
  bell,
  book,
  briefcase,
  calendar,
  check,
  'chevron-down': chevronDown,
  'chevron-right': chevronRight,
  'chevron-up': chevronUp,
  close,
  code,
  'collapse-all': collapseAll,
  ellipsis,
  error,
  extensions,
  file,
  'file-pdf': filePdf,
  files,
  folder,
  'folder-opened': folderOpened,
  'git-branch': gitBranch,
  github,
  info,
  json,
  'layout-panel': layoutPanel,
  'layout-panel-off': layoutPanelOff,
  'layout-sidebar-left': layoutSidebarLeft,
  'layout-sidebar-left-off': layoutSidebarLeftOff,
  library,
  'link-external': linkExternal,
  location,
  markdown,
  'mortar-board': mortarBoard,
  'open-preview': openPreview,
  package: packageIcon,
  paintcan,
  refresh,
  search,
  'settings-gear': settingsGear,
  'source-control': sourceControl,
  terminal,
  'terminal-bash': terminalBash,
  verified,
  warning,
}

export type IconName = keyof typeof icons
