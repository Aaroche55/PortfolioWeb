---
title: This Portfolio
year: 2026
status: Completed
category: Web Development
tags: [TypeScript, React, Vite, Tailwind CSS, Zustand, Shiki, Zod]
github: https://github.com/Aaroche55/PortfolioWeb
---

The site you're looking at: a portfolio that works like a code editor. Everything you can open is a real Markdown, JSON or BibTeX file, compiled when the site is built.

## What's inside

- **Explorer, tabs and breadcrumbs**, with a formatted preview and a highlighted source view for every file.
- **A command palette** for jumping to files, running commands and switching themes with a live preview.
- **A working terminal** with `ls`, `cd`, `cat`, `grep` and `git log`, a step-by-step `contact` command, and a few easter eggs.
- **Editor features reused for content:** my career is a git history in Source Control, and my skills are listed as Extensions.
- **Five themes**, plus layouts for tablets and phones with a bottom-sheet terminal and swiping between tabs.

## How it's built

- **Content compiled at build time.** A custom Vite plugin renders Markdown, highlights code with Shiki, parses BibTeX, validates every file with Zod and builds the search index. The browser does none of this work.
- **Content kept separate from code.** Adding a role or project means adding a Markdown file. A missing field or broken link fails the build with a message naming the file.
- **One command registry** behind the keybindings, menus, palette and terminal, so every action behaves the same wherever it's triggered.
- **Small, lazy bundles.** Each file is a ~1 KB chunk loaded when it's opened, and the main bundle is about 114 KB gzipped.

## Highlights

- Lighthouse scores of 100 for performance, accessibility, best practices and SEO, on desktop and mobile.
- Designed to stay smooth: resizing panels, dragging the bottom sheet and highlighting search results update the DOM directly, without re-rendering React.
- Every page has its own URL and HTML, so links preview properly and search engines can index them.
- Rebuilt from my first React and Tailwind portfolio from 2025.
