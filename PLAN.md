# Portfolio Redesign: IDE Edition

The site becomes a code editor. Visitors explore Aaron's portfolio by opening
files, switching tabs, searching, and using a terminal. The layout is
VS Code's, so it feels familiar right away. It has its own colours, name and
finish, so it looks like a designed product rather than a copy.

All work happens on the `redesign` branch. `main` (the live site) is not
touched until the redesign is finished and approved.

---

## Decisions

| Topic | Decision |
|---|---|
| Fidelity | VS Code layout and behaviour, with a more polished look and its own identity |
| Content display | Formatted **preview** by default, with a **view source** toggle per file |
| Themes | Several original themes. Default: **Amethyst**, a dark theme with a purple accent |
| Terminal | Full playground: navigation, tab completion, history, easter eggs |
| Mobile | Simplified editor: explorer drawer, scrollable tabs, bottom-sheet terminal |
| Audience | Keep the IDE feel. A **Welcome** tab guides first-time visitors. No plain view |
| Content | Carried over, then trimmed and rewritten to suit the IDE design. "Future Publications" is dropped |
| CV | Hidden until a PDF exists, then switched on by dropping in the file (see below) |
| Dependencies | Use libraries freely, but **performance comes first** (see budgets) |

---

## Tech stack

| Concern | Choice | Why |
|---|---|---|
| UI | **React 19** + **React Compiler** | App-like state (tabs, panels, terminal) suits React. The compiler handles memoisation automatically |
| Build | **Vite 8** | Fast dev server, small production bundles |
| Language | **TypeScript** (strict) | Catches mistakes early with this many moving parts |
| Styling | **Tailwind CSS 4**, all colours from **CSS variables** | A theme is one block of variables. Switching costs nothing at runtime |
| State | **zustand** | Small, selector-based, so components only re-render when their own slice changes |
| Icons | **@vscode/codicons** (CC-BY-4.0, credited) | The authentic editor icon set |
| Fonts | Self-hosted **Inter** (UI) and **JetBrains Mono** (code) via Fontsource | No third-party font requests |
| Highlighting | **Shiki**, run **at build time** | VS Code's own grammars. Nothing is highlighted in the browser |
| Markdown | **unified / remark / rehype**, run **at build time** | Previews ship as ready-made HTML |
| Content validation | **zod**, at build time | A typo in a content file fails the build with a clear message |
| Search | Literal and regex line search over a build-time text index, like VS Code's | The whole site is a few hundred lines, so a search index library isn't needed. The index loads only with the Search view |
| Command palette | Custom quick input (WAI-ARIA combobox) | Supports VS Code's modes (files, `>` commands, `:` line, `?` help, theme picker with live preview) and highlights fuzzy matches. Smaller than a library, and loaded on first use |
| Panel resizing | Custom "sash" component | Sizes in pixels like VS Code, and dragging writes a CSS variable directly, so React never re-renders mid-drag |
| Routing | Custom URL sync, no router library | The active tab *is* the route |
| Animation | CSS transitions first. `motion` only where gestures need physics (mobile drawers and sheets) | Keeps the core bundle light |

### Performance principles and budgets

- **Smooth above all:** interactions hold 60fps. Dragging, resizing and
  scrolling never cause React re-renders on every frame.
- **Small first load:** the workbench layout loads first. Heavy features
  (terminal, command palette, search index, source view) are split into
  separate bundles and fetched when first used or when the browser is idle.
- **Work done at build time:** markdown, syntax highlighting and the content
  tree are all compiled during the build.
- **No flash on load:** a small inline script applies the saved theme before
  the first paint.
- **Targets:** core JS under 120 KB gzipped, Lighthouse performance score of
  95 or higher, CLS of 0.
- **Re-render discipline:** narrow zustand selectors, stable components, and
  long lists virtualised if they ever appear.

---

## Architecture

```
src/
├── main.tsx                 entry point
├── app/                     App root, global providers, keybindings
├── workbench/               the editor window
│   ├── Workbench.tsx        overall grid
│   ├── title-bar/
│   ├── activity-bar/
│   ├── sidebar/             Explorer · Search · Source Control · Extensions
│   ├── editor/              tabs, breadcrumbs, preview and source views
│   ├── panel/               Terminal · Problems · Output
│   └── status-bar/
├── features/                self-contained features (terminal, palette, contact…)
├── content/                 the portfolio's actual files (md / json / bib / sh)
├── state/                   zustand stores (layout, tabs, theme…)
├── themes/                  theme registry and one CSS file per theme
├── components/              shared UI building blocks (Icon, Sash, Tooltip…)
├── lib/                     framework-free helpers (platform, storage…)
└── styles/                  global CSS and Tailwind setup
```

- **Content pipeline:** a Vite plugin compiles `src/content/` into a manifest
  (the tree, titles and metadata), loaded straight away, plus one small bundle
  per file (highlighted source and rendered preview), loaded on open and
  prefetched on hover.
- **Preview renderers by file type:**

  | File type | Preview |
  |---|---|
  | `.md` | Formatted HTML |
  | `.json` | Timeline component |
  | `.bib` | Citation cards |
  | `.sh` | Contact form |
  | `package.json` | Skills |

- **Feature isolation:** each feature lives in `features/<name>/` and exposes
  its commands to the command palette, terminal and menus through one shared
  **command registry**. Keybindings, menus and the palette all call the same
  commands.

---

## Content model

```
portfolio/
├── README.md              landing page (name, tagline, highlights)
├── about.md
├── experience/
│   ├── research-scientist-intern.md
│   ├── software-engineer-intern.md
│   └── medical-research-assistant.md
├── projects/
│   └── <one .md per project>
├── education.json         preview: timeline
├── publications.bib       preview: citation cards
├── package.json           skills listed as "dependencies"
├── contact.sh             preview: contact form ("Run ▷" sends via Formspree)
└── cv.pdf                 appears only if the file exists
```

- **URLs:** one per file, e.g. `/about` and `/experience/research-scientist-intern`.
  The old URLs (`/about`, `/education`, `/experience`, `/publications`,
  `/projects`, `/contact`) keep working.
- **Turning the CV on:** place a PDF at `src/content/cv.pdf` and rebuild. It
  then appears in the explorer, the `cv` terminal command and the "Download CV"
  palette command. With no file, nothing CV-related shows anywhere.
- **Contact form:** keeps the existing Formspree endpoint.

---

## Desktop (1024px and wider)

- **Title bar:**
  - Window dots on the left.
  - Working menus: File, View, Go, Terminal, Help.
  - A "command centre" search box in the middle that opens the palette.
  - Buttons on the right to show or hide the sidebar and panel.
- **Activity bar:**
  - Top: Explorer, Search, Source Control, Extensions.
  - Bottom: Account (social links) and Settings (themes).
  - Clicking the active view collapses the sidebar.
- **Sidebar views:**
  - **Explorer:** file tree, navigable with the keyboard, with file-type icons.
  - **Search:** full-text search with highlighted matches. Clicking a result
    opens the file at that spot.
  - **Source Control:** the career shown as a git log. Each role or milestone
    is a commit.
  - **Extensions:** skills as installed extensions. Clicking one shows where
    the skill was used.
- **Editor:**
  - Temporary tabs (italic) on single-click, kept open on double-click.
  - Tabs can be dragged to reorder. Middle-click closes a tab.
  - Breadcrumbs.
  - Preview/source toggle.
  - Source view has line numbers, highlighting and a clickable minimap.
  - Optional extra: split editor.
- **Welcome tab:**
  - Start links, recent work, and a walkthrough (⌘P, terminal `help`, themes).
  - "Show on startup" checkbox.
- **Panel (resizable):**
  - **Terminal:** the playground.
  - **Problems:** joke warnings, e.g. `⚠ TODO: graduate (ETA 2027)`.
  - **Output:** the contact form's send log.
- **Status bar:**
  - Left: branch and "✓ open to work".
  - Right: core skills, cursor position, theme picker and socials.
- **Shortcuts:**

  | Shortcut | Action |
  |---|---|
  | ⌘/Ctrl+P | Go to file |
  | ⌘/Ctrl+Shift+P | Command palette |
  | ⌘/Ctrl+B | Show or hide the sidebar |
  | Ctrl+\` or ⌘/Ctrl+J | Show or hide the terminal |
  | Alt+W | Close tab (the browser reserves ⌘W) |
  | Alt+[ / Alt+] | Previous / next tab (the browser reserves Ctrl+Tab) |
  | ⌘/Ctrl+Shift+V | Toggle preview and source |

## Tablet (768px to 1023px)

- Desktop layout, but the sidebar floats over the editor instead of pushing it.
- The terminal panel starts closed.
- No minimap.
- The menus collapse into a single "☰" menu.

## Mobile (below 768px)

```
┌─────────────────────────┐
│ ☰   about.md  ›  …    🔍 │  top bar
├─────────────────────────┤
│ README  about ×  exp… → │  tabs (scroll sideways)
├─────────────────────────┤
│                     </> │  preview/source toggle
│  # About                │  editor (full width)
├─────────────────────────┤
│ ⑂ main   ✓ open   >_  ☾ │  status bar
└─────────────────────────┘
```

- **Top bar:** ☰ opens the explorer drawer, the middle shows the shortened
  breadcrumb, and 🔍 opens the command palette.
- **Explorer drawer:**
  - Opens from ☰ or by swiping in from the left edge.
  - The top switches between Files, Search, Git log and Skills.
  - Social links sit at the bottom.
  - Choosing a file opens it and closes the drawer.
- **Tabs:**
  - The strip scrolls sideways, and only the active tab shows its "×".
  - Swiping the editor left or right changes tab.
- **Editor:**
  - Preview by default, sized for comfortable reading.
  - Source view still works, with lines wrapped and no minimap.
- **Terminal:**
  - A bottom sheet opened from ">_" in the status bar. Dragging it up makes it
    full screen.
  - A row of tappable command shortcuts sits above the keyboard (`help`, `ls`,
    `whoami`, `open…`, `theme…`).
  - It stays correctly placed when the phone keyboard opens.
- **Command palette:** a full-screen sheet.
- **Welcome tab:** sections stacked as cards.
- **Status bar:** cut down to branch, open-to-work, terminal and theme.
- **Throughout:**
  - Touch targets of at least 44px.
  - Respects the "reduce motion" setting.

---

## Terminal playground

- **Behaviour:** Tab completion, ↑/↓ command history, and `Ctrl+L` to clear.
- **Core commands:**

  | Command | What it does |
  |---|---|
  | `help`, `ls`, `cd`, `cat`, `open`, `clear` | Basic navigation |
  | `whoami` | System-info-style summary card |
  | `git log` | Work history |
  | `skills` | Lists skills |
  | `contact` | Step-by-step contact flow |
  | `theme <name>` | Changes the theme |
  | `history`, `exit` | Command history, and closing the panel |
  | `cv` | Opens the CV (only when a CV exists) |
  | `tree`, `grep`, `search` | Show every file, search the files, or open the Search view |

- **Easter eggs:** `sudo hire aaron`, `rm -rf /`, `coffee`, `matrix`, `vim`
  (good luck quitting), `cowsay`, `fortune`, `ls -a` and more.

## Themes (original designs)

| Theme | Description |
|---|---|
| **Amethyst** (default) | Deep violet-black with a purple accent |
| **Daylight** | Clean light theme with a violet accent |
| **Ember** | Warm, low-contrast dark theme |
| **Contrast** | High-contrast theme for accessibility |
| **Neon** | Synthwave-style dark theme with pink and cyan |

- **Switching:** from the status bar, the command palette or `theme <name>` in
  the terminal.
- **First visit:** follows the visitor's light/dark system preference.
- **Persistence:** the visitor's choice is remembered.

---

## Phases

At the end of each phase, work pauses for a review in the browser.

- [x] **1. Foundation:**
  - Upgrade the tooling and move to TypeScript, ESLint and Prettier.
  - Set up the theme system and the empty editor layout with all regions and
    resizable sashes.
  - Remove the old page code. The old content stays on `main` for reference.
- [x] **2. Content and editor:**
  - Build the content pipeline and migrate and rewrite the content.
  - Explorer tree, tabs, URL sync, previews, source view and breadcrumbs.
- [x] **3. Sidebar views:** Search, Source Control and Extensions.
- [x] **4. Interaction:**
  - Command registry and keybindings.
  - Command palette, terminal playground and title-bar menus.
- [x] **5. Features:**
  - Welcome tab, contact form, and the Problems and Output panels.
  - All themes and the CV switch.
- [x] **6. Responsive:** the tablet and mobile layouts.
- [x] **7. Polish and launch:**
  - Motion, accessibility and performance passes.
  - Per-route meta and prerendered HTML for SEO and link previews.
  - Update the README, then merge to `main` and deploy (`npm run deploy`).

## Working conventions

- All work goes on the `redesign` branch, with small, regular commits.
- Commit messages are short and in the imperative ("Add theme system").
- No Claude Code co-author or attribution lines in commits.
