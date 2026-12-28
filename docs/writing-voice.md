# Writing voice and editorial standards

Every post on this site should read like an engineer sharing sharp, concrete takeaways that any curious reader (including someone finding it on LinkedIn) can follow without decoding insider acronyms.

## Core structure

1. **Claim or question first, evidence second.** Every section opens with one clear claim, idea, or question, followed directly by the evidence, visual proof, or answer. Do not write pedantic lists of facts without a point.
2. **General-audience clarity.** Never drop raw standard codes or insider acronyms (like `WCAG AAA (7:1)`, `RRF`, `IoU`, `mAP`, `F1`, or `OKLCH C`) onto chart axes, reference lines, or section headers without plain-English meaning. Put human-readable labels on charts (for example, "Comfortable reading bar" instead of "WCAG AAA (7:1)") and keep exact technical definitions brief and grounded in plain language.
3. **Zero UI-narration or meta-prompt copy.** Never describe how a widget works in prose or echo authoring instructions (never write things like "Item X stays pinned on top while the rest sort by the active tab"). Let the visual design communicate itself.
4. **Real plotting frameworks only.** Render data charts (scatter plots, bar charts, line charts, polar plots, forest plots) through a real charting library (Apache ECharts via `src/components/viz/echarts-setup.ts`), never hand-rolled SVG/CSS math held together with manual pixel offsets.
5. **Natural, everyday axis language.** Use direct, obvious words on visual scales (`Low contrast` / `High contrast`, `Muted colors` / `Loud neon`, `Worse` / `Better`) rather than clever or vague metaphors.

## Voice rules

6. **Write in first person with a point of view.** Say "I", "my setup", and what surprised, broke, or mattered. Use natural contractions ("don't", "can't", "it's", "didn't").
7. **Vary sentence length and cut verbosity.** Mix short punchy sentences with clear explanations. Trim background bios to one or two sentences max.
8. **Kill LLM templates and banned punctuation.** Never open with "This post explains..." or "In this guide...". Never use em dashes, en dashes, middots, or robotic scaffolding ("Two rules keep...", "Being honest makes the case stronger...").
9. **Show concrete examples visually and link official docs.** Use `<ExampleCard />` (`src/components/viz/ExampleCard.astro`) for worked examples, and link external tools or papers to official documentation on first mention.
10. **Protect every fact.** Keep every number, command, repo link, and negative result exact.

## Pre-publish verification

1. Run `npm run writing:pack -- src/content/blog/<slug>.mdx` and verify with a zero-context blind reader against `docs/blind-reader-rubric.md`.
2. Verify zero em dashes, en dashes, and middots in rendered HTML.
3. Run `node scripts/verify-ui.mjs <route>` and visually inspect top, middle, and bottom screenshots at desktop (`1440px`) and mobile (`390px`), including the author card and footer.
