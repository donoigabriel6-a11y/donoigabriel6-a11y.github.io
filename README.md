# grfn — Developer Portfolio

Personal portfolio for **grfn** ([@donoigabriel6-a11y](https://github.com/donoigabriel6-a11y)) — full-stack developer building tools for gaming, accessibility & homebrew.

**Live:** https://donoigabriel6-a11y.github.io/

## Embedded project: Sleigh — Santa Tracker

[`santa-tracker/`](santa-tracker/) is a built sub-site (React 19 · Three.js · MapLibre GL · Vite) — a live NORAD Santa Tracker. It is served statically from this repo at https://donoigabriel6-a11y.github.io/santa-tracker/ and linked from the hero button, a showcase card on the home page, the mobile menu and the footer.

- The folder contains the compiled `dist/` output only (source lives in the separate SantaTracker project). It was built with `npm run build:static` (`vite build --mode static`), which uses relative asset paths and talks to NORAD's feed directly from the browser — no backend needed.
- To update it, rebuild the SantaTracker project with `npm run build:static` and copy its `dist/` over `santa-tracker/`.
- Preview image: `assets/santa-tracker.jpg`.

## Features

- **Sleigh — Santa Tracker** — a live NORAD-powered holiday tracker embedded at `/santa-tracker/` with a launch button in the hero, a showcase card on the home page, and links in the mobile menu and footer.
- **Hacker-text code background** — full-width hidden code fills the background across every row and column, but stays invisible until the pointer passes over it; letters light up in blue around the cursor with click bursts and touch trails.
- **Live GitHub sync** — star counts, forks, licenses, "updated" dates, demo links, repo totals and the contact terminal stay in sync with the GitHub API (ETag revalidation, pauses when the tab is hidden, catches up on focus/online). A status line shows when the last sync happened.
- **Projects explorer** — search across names, descriptions, topics and languages with match highlighting (`/` focuses the box, `Esc` clears), language filter chips with live counts, sort by featured / most stars / recently updated, shareable URL state (`?q=…&lang=…&sort=…`), and an empty state with a reset button.
- **Project cards** — clickable titles, fork + star counts, license chips, live demo links when a repo has a homepage, and relative "updated" dates.
- Skills grid, animated counters, scroll reveals, magnetic buttons, cursor glow, reading-progress bar and a terminal typing effect.
- Fully responsive with a mobile menu, `prefers-reduced-motion` support, skip link, screen-reader live region and keyboard-friendly controls.
- SEO & sharing: Open Graph / Twitter card image, JSON-LD `Person` data, canonical URL, favicon, `robots.txt`, `sitemap.xml`, and a themed `404.html`.

## Tech

Plain HTML, CSS and native ES modules — no build step, no dependencies. Served statically by GitHub Pages straight from `main`.

```
index.html              markup & static content
404.html                themed not-found page
styles.css              theme, layout, animations
main.js                 renders projects/skills, boots modules
data/                   project & skill data (services/process are legacy)
modules/                feature modules (explorer, github sync, nav, ...)
assets/                 favicon, social card, touch icon, Santa Tracker preview
santa-tracker/          built Sleigh Santa Tracker sub-site (static build)
robots.txt, sitemap.xml search engine metadata
```

## Run locally

```sh
python -m http.server 8084
# or any static server, then open http://localhost:8084/
```

(A server is needed because the site uses ES modules, which don't load from `file://`.)
