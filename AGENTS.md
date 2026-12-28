# Repository guide

Repo for `https://fcoelhomrc.github.io/`, built with Astro static output and deployed from `main` to `gh-pages` via `.github/workflows/deploy.yml`.

## Diagrams and data charts

- Architecture diagram guidelines live in `docs/diagram-guidelines.md`. Edit JSON specs under `src/diagrams/projects/` and `src/diagrams/blog/`. Never hand-edit compiled SVGs under `public/diagrams/` or `public/blog/`.
- Compile and validate architecture diagrams with `npm run diagrams`, `npm run diagrams:check`, and `node --test scripts/diagrams/build.test.mjs`.
- Data visualizations (scatter plots, bar charts, line charts, polar charts, forest plots) must use Apache ECharts via `src/components/viz/echarts-setup.ts`, never hand-rolled SVG/CSS chart math. Use plain-English axis scales and reference lines that a general audience can read immediately.

## Writing and layout

- Voice and editorial rules live in `docs/writing-voice.md`. Every section follows a clear claim/question to evidence/answer flow, written so a general technical audience (for example, a LinkedIn reader) can follow without decoding insider acronyms.
- Never write UI-narration or meta-prompt copy in articles or chart subtitles.
- Never use em dashes, en dashes, or middots in blog posts or visual components.
- Before publishing or revising technical posts, run a blind-reader check using `npm run writing:pack -- src/content/blog/<slug>.mdx` and `docs/blind-reader-rubric.md`.
- Use `src/components/viz/ExampleCard.astro` for structured worked examples and link external tools or papers to official documentation on first mention.
- Keep `/blog/` topic filters general and durable (`Evaluation`, `AI Systems`, `Self-Hosting`, `Craft`), never project-specific.
- Keep `.prose` centered on desktop and stick to the clean Rosé Pine palette. Do not add decorative background radial gradients or grids.

## Definition of done

Work is finished only after live deployment passes.

1. Run `npm run diagrams:check`, `node --test scripts/diagrams/build.test.mjs scripts/writing/blind-review.test.mjs`, and `npm run build` (`astro check && astro build`).
2. Verify visual changes in headless Chrome via `node scripts/verify-ui.mjs <routes...>` at desktop (`1440px`) and mobile (`390px`), inspecting top, middle, and bottom screenshots (including the author card and footer) plus zero console errors and zero horizontal overflow.
3. Commit cleanly on `main` and push to `origin/main`.
4. Watch both `Deploy site` and `pages-build-deployment` workflows to `success` and verify the affected live URLs on `https://fcoelhomrc.github.io/`.
