# aaronroche.ie

My portfolio, built to look and work like a code editor. You explore it by
opening files, switching tabs, searching, and using a terminal.

**Live at [aaronroche.ie](https://aaronroche.ie).**

![The portfolio](public/og-image.png)

## What it can do

- **Explorer, tabs and breadcrumbs:** every part of the portfolio is a file.
  Each file shows as a formatted preview, with a highlighted source view one
  shortcut away (⇧⌘V).
- **Command palette:**
  - ⌘P to go to a file
  - ⇧⌘P to run a command
  - ⌃G to go to a line
  - a theme picker with live preview
- **Sidebar views:**
  - **Search:** live, with highlights in the open file
  - **Source Control:** my career shown as a git history
  - **Extensions:** my skills
- **Terminal:**
  - `ls`, `cd`, `cat`, `grep`, `git log`, `whoami`
  - `contact`, a step-by-step way to send me a message
  - a few easter eggs
- **A runnable contact form** (`contact.sh`), plus **Problems** and **Output** panels.
- **Five themes:** Amethyst, Daylight, Ember, Neon and Contrast.
- **Layouts for tablets and phones:** a drawer, a bottom-sheet terminal, and
  swiping between tabs.
- **Every page is a real URL with its own HTML,** so links preview properly
  and search engines can index each page.

## Editing the content

Everything the site shows lives in [`src/content/`](src/content). Edit those
files and rebuild: no code changes needed. The build checks every content
file, and a mistake (a missing field, a badly formatted date, a link to a file
that doesn't exist) fails the build with a message naming the file and the
problem.

| File | What it is |
| --- | --- |
| `README.md` | The landing page |
| `about.md` | About me |
| `experience/*.md` | One file per role |
| `projects/*.md` | One file per project |
| `education.json` | Degrees, coursework and achievements |
| `publications.bib` | Press and publications, in BibTeX |
| `package.json` | Skills, grouped as "dependencies" |
| `contact.sh` | The contact form's settings (see [CONTACT_FORM_SETUP.md](CONTACT_FORM_SETUP.md)) |

### Adding a role

Create `src/content/experience/<company>.md`:

```markdown
---
role: Software Engineer
company: Example Ltd
location: Dublin, Ireland
type: Internship        # shown above the title
start: 2027-01          # YYYY-MM
end: present            # YYYY-MM, or "present"
tags: [Python, React]   # also links the role to matching skills
---

One-sentence summary.

## What I did

- …

## Highlights

- …
```

It appears in the Explorer (newest first), the Source Control history, the
terminal's `git log` and search. Skills whose names match a tag link to it.

### Adding a project

Create `src/content/projects/<name>.md` with `title`, `year`, `status`
(`Completed`, `In progress` or `Planned`), `category`, `tags`, and optionally
`github` and `demo` links.

### Adding the CV

Drop a PDF at `src/content/cv.pdf` and rebuild. It then appears:

- in the Explorer, with a viewer at `/cv`
- in the terminal's `cv` command
- as "Open CV" in the File menu and command palette
- on the Welcome tab

The "cv.pdf not found" problem also disappears.

### Skills

In `src/content/package.json`, each skill is `"name": "familiar" | "proficient" | "advanced"`.
The groups are `dependencies` (languages), `mlDependencies`,
`roboticsDependencies` and `devDependencies` (tooling).

## Development

Requires Node 20.19+ or 22.12+.

```sh
npm install
npm run dev        # dev server; content edits reload automatically
npm run build      # typecheck and production build into dist/
npm run preview    # serve the production build
npm run lint       # ESLint
npm run format     # Prettier
```

## Testing

```sh
npm test             # unit tests (Vitest)
npm run test:watch   # unit tests, rerun on every change
npm run test:e2e     # smoke tests in a real browser (Playwright)
npm run lighthouse   # Lighthouse scores, phone and desktop
```

- **Unit tests** sit next to the code they test (`*.test.ts`). They cover the
  content plugin's validation and BibTeX parsing, the terminal's argument
  parsing, paths, commands and tab completion, and the command palette's
  fuzzy matching. They run against the real files in `src/content/`.
- **Smoke tests** live in [`e2e/`](e2e). They build the site, serve it, and
  open each main page at desktop, tablet and phone sizes, checking that it
  loads without errors, shows its content, uses the right layout and doesn't
  scroll sideways. The first run needs a browser: `npx playwright install chromium`.
- **Lighthouse** checks five pages against
  [`lighthouserc.json`](lighthouserc.json): 100 for accessibility, best
  practices and SEO, and at least 90 for performance, which varies from run to
  run. Reports are written to `lighthouse/`. It needs Chrome; to use
  Playwright's Chromium, set `CHROME_PATH` to its `chrome` executable.

## Deploying

Every push to `main` deploys the site. The
[Deploy workflow](.github/workflows/deploy.yml) builds it and publishes
`dist/` to the `gh-pages` branch, which GitHub Pages serves at aaronroche.ie
(`public/CNAME`). To redeploy without a new commit, run the workflow from the
Actions tab.

Every pull request runs the [Check workflow](.github/workflows/check.yml):
lint, build and unit tests, the smoke tests, and Lighthouse. A change that
would break the deploy, the layout or the scores shows up before it's merged.
If the smoke tests fail, the Playwright report is attached to the run; the
Lighthouse reports always are.

To deploy from your own machine instead:

```sh
npm run deploy
```

## How it's built

- **Stack:** React 19 (with the React Compiler), Vite 8, TypeScript, Tailwind CSS 4 and zustand.
- **Content compiled at build time:** a Vite plugin ([`plugins/content`](plugins/content)) does the work up front:
  - renders Markdown
  - highlights code with Shiki, using colours from CSS variables so highlighting follows the theme
  - parses BibTeX
  - validates everything with zod
  - builds the search index, career timeline, skills list and problems
  - writes one HTML page per route

  The browser does none of this work.
- **Small, lazy bundles:** each file is a ~1 KB chunk loaded when opened.
  The palette, terminal, sidebar views, previews and phone layout are
  separate chunks, preloaded when the browser is idle. The main bundle is
  about 114 KB gzipped.
- **Smooth interactions:** resizing panels, dragging the bottom sheet,
  search highlights (CSS Custom Highlight API) and the minimap all update
  the DOM directly instead of re-rendering React.
- **One command registry:** keybindings, menus, the palette and the terminal
  all run the same commands ([`src/app/commands.ts`](src/app/commands.ts)).
- **Themes are CSS variables:** each theme is one file in
  [`src/themes/`](src/themes), registered in `registry.ts`.

```
src/
├── app/          commands, keybindings, router, site constants
├── content/      the portfolio's files
├── features/     palette, terminal, search, contact, problems, output, onboarding
├── state/        layout, editor and theme stores
├── themes/       one CSS file per theme
├── vfs/          the virtual file system over the compiled content
└── workbench/    the editor window: title bar, sidebar, editor, panel, status bar, phone layout
```

Lighthouse scores 100 for performance, accessibility, best practices and SEO,
on both desktop and mobile.

## Credits

- Icons: [Codicons](https://github.com/microsoft/vscode-codicons) by Microsoft, licensed CC BY 4.0.
- Fonts: [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), licensed under the SIL Open Font License.
