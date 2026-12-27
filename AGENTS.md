# Repository guide

Repo for `https://fcoelhomrc.github.io/`, built with Astro static output and deployed from `main` to `gh-pages` via `.github/workflows/deploy.yml`.

## Diagrams

- Guidelines live in `docs/diagram-guidelines.md`.
- Edit JSON specs under `src/diagrams/projects/` (portfolio covers) and `src/diagrams/blog/` (article figures). Never hand-edit compiled SVGs under `public/diagrams/` or `public/blog/`.
- Compile and validate with `npm run diagrams`, `npm run diagrams:check`, and `node --test scripts/diagrams/build.test.mjs`.

## Writing and layout

- Voice and editorial rules live in `docs/writing-voice.md`. Keep articles concise, concrete, and general enough to transfer beyond one personal setup.
- Before publishing new technical posts, run a blind-reader check using `npm run writing:pack -- src/content/blog/<slug>.mdx` and `docs/blind-reader-rubric.md` to catch undefined jargon, ungrounded leaps, or distracting insider details.
- Use `src/components/viz/ExampleCard.astro` for structured worked examples and link external tools or papers to official documentation on first mention.
- Keep `/blog/` topic filters general and durable (`Evaluation`, `AI Systems`, `Self-Hosting`, `Craft`), never project-specific.
- Keep `.prose` centered on desktop and stick to the clean Rosé Pine palette. Do not add decorative background radial gradients or grids.

## Definition of done

Work is finished only after live deployment passes.

1. Run `npm run diagrams:check`, `node --test scripts/diagrams/build.test.mjs`, and `npm run build` (`astro check && astro build`).
2. Verify visual changes in headless Chrome at desktop (`1440px`) and mobile (`390px`) when UI or diagrams change.
3. Commit cleanly on `main` and push to `origin/main`.
4. Watch both `Deploy site` and `pages-build-deployment` workflows to `success` and verify the affected live URLs on `https://fcoelhomrc.github.io/`.
