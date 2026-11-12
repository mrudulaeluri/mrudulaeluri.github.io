# Portfolio

Personal portfolio for Mrudula Eluri, built as a living systems map.

## Stack

Next.js (App Router, static export), TypeScript, Tailwind CSS, Framer Motion. Canvas and SVG for every animation. No 3D libraries.

## Editing content

All content lives in typed data files, so copy can change without touching components:

- `src/data/site.ts`: name, positioning, links, signal strip, recruiter view, writing, beyond code, contact.
- `src/data/projects.ts`: every visible project, with lanes, status, stack, bullets, architecture diagram, decisions and metrics.
- `src/data/lanes.ts`: the nine lanes, their colors and flagships.
- `src/data/experience.ts`: the commit-history timeline.
- `src/data/hidden.ts`: projects that exist in the bank but are not rendered yet, and what they need. Only the predeploy script reads this file.

Set `NEXT_PUBLIC_SITE_URL` to the final domain before deploying so metadata, the sitemap and OpenGraph URLs are correct.

## Scripts

```
npm run dev              # local dev server
npm run build            # production build, static export to ./out
npm run start            # serve ./out locally
npm run typecheck        # tsc --noEmit
npm run predeploy-check  # list in-progress projects, hidden projects and missing links
```

## Themes

Night Ops (dark) and Blueprint (light) are both fully designed. The round theme button in the nav toggles between them, the choice is remembered, and the system preference is respected on first visit.

## Keyboard

- `Ctrl K` or `Cmd K`: command palette
- `?`: shortcuts
- `T`: toggle theme
- `R`: 30-second view
