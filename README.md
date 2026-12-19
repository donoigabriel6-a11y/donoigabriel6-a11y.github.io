# grfn — Developer Portfolio

Personal portfolio for **grfn** ([@donoigabriel6-a11y](https://github.com/donoigabriel6-a11y)) — full-stack developer building tools for gaming, accessibility & homebrew.

**Live:** https://donoigabriel6-a11y.github.io/

## Features

- **Hacker-text code background** — hidden code lights up in blue around the cursor on a canvas behind the page, with click bursts, touch trails, and an idle drift for reduced pointer activity.
- **Live GitHub stars** — star counts on the project cards and in the contact terminal stay in sync with the GitHub API (revalidated with ETags, refreshes on tab focus).
- Project filtering by language, skills grid, animated counters, scroll reveals, magnetic buttons, cursor glow and a terminal typing effect.
- Fully responsive with a mobile menu, plus `prefers-reduced-motion` support across the effects.

## Tech

Plain HTML, CSS and native ES modules — no build step, no dependencies. Served statically by GitHub Pages straight from `main`.

```
index.html              markup & static content
styles.css              theme, layout, animations
main.js                 renders projects/skills, boots modules
data/                   project, skill, service & process data
modules/                feature modules (background, github sync, nav, ...)
```

## Run locally

```sh
python -m http.server 8084
# or any static server, then open http://localhost:8084/
```

(A server is needed because the site uses ES modules, which don't load from `file://`.)
