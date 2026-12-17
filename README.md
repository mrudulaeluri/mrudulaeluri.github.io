# Mrudula Eluri: Portfolio

My personal site. I build AI systems and the backends that keep them running, and this site shows that work in depth: each project gets a full case study with a live simulation, an architecture diagram and the numbers behind it.

## What's on the site

- **Home**: a hero, then Experience (a file explorer of roles), Skills (grouped tabs that link to the projects using each skill), Projects, Beyond the Code and Contact.
- **Projects**: Top projects plus nine engineering lanes (AI & LLM, ML Systems, Full-Stack, Backend, Data Engineering, Data Science, Cloud, Systems, Quant). Each project card runs a small live simulation.
- **Project pages** (`/projects/<slug>`): one page per project, with a hook and answer, stat cards, a live canvas simulation, a hand-drawn architecture diagram whose parts explain themselves on hover, the grouped stack, key decisions with the main tradeoff, results and the bugs testing caught.
- **Resume** (`/resume`): an HTML version of the resume that prints to one US Letter page, with a PDF download. The same resume appears in the 30-second view.
- **30-second view**: a button in the nav (or `R`) collapses the site into the resume, for a quick read.

## Stack

Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS 4, Framer Motion and simple-icons. Every simulation and diagram is drawn with Canvas or SVG; there are no 3D or chart libraries. The build output is plain static files, so any static host can serve it.

## Running it locally

Requires Node.js 20 or newer.

```
npm install
npm run dev          # http://localhost:3000
```

## Scripts

```
npm run dev              # local dev server
npm run build            # static export to ./out (runs the prebuild steps below first)
npm run start            # serve ./out locally
npm run typecheck        # tsc --noEmit
npm run predeploy-check  # placeholders, missing links, content checks and the Top projects list
```

`npm run build` first runs `scripts/gen-icons.mjs` (tech icons from simple-icons) and `scripts/fetch-github.mjs` (the contribution heatmap). The fetch uses `GITHUB_TOKEN` or the `gh` CLI when available, and otherwise keeps the committed `src/data/generated/github.json`, so the build never fails on it.

## Editing content

All content lives in typed data files, so copy changes never touch components:

| File | What it holds |
| --- | --- |
| `src/data/site.ts` | Name, positioning line, links, Beyond the Code and Contact |
| `src/data/projects.ts` | Every project: lanes, stack, card bullets, case-study sections, diagram nodes, decisions, metrics, results and bugs |
| `src/data/lanes.ts` | The nine lanes, their colors and flagship projects |
| `src/data/experience.ts` | Roles shown in the Experience explorer |
| `src/data/skills.ts` | Skill groups and which projects and roles use each skill |
| `src/data/tech.ts` | The tech catalog: every stack item, its category and icon |
| `src/data/resume.ts` | Resume text for `/resume` and the 30-second view; keep it in sync with `public/resume.pdf` |

Architecture diagrams are in `src/components/case-study/diagrams/` (one file per project, registered in `index.ts`). Simulations are in `src/components/sims/` (registered in `registry.ts`).

## Deploying

The site is live at **https://mrudulaeluri.github.io**, served by GitHub Pages. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the static export and publishes `./out`; the update is live a couple of minutes later. The workflow sets `NEXT_PUBLIC_SITE_URL`, so the sitemap, canonical links and link previews use the live address.

## Themes and keyboard

Night Ops (dark) and Blueprint (light) are both fully designed. The theme button in the nav switches between them, the choice is remembered, and the system preference is used on a first visit.

| Key | Action |
| --- | --- |
| `Ctrl K` / `Cmd K` or `/` | Search the site |
| `?` | Show the shortcuts |
| `T` | Switch theme |
| `R` | 30-second view |
| `Esc` | Close a dialog |
