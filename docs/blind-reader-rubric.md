# Blind-reader editorial audit

A writer who just spent weeks inside a project suffers from the curse of knowledge. Jargon, unexplained acronyms, pedantic fact dumps, and awkward chart labels feel obvious to the author and lose a general technical reader immediately.

## How the blind-reader check works

1. Extract only the reader-facing surface of a post (title, description, prose, chart titles/subtitles, diagram captions, and `ExampleCard` rows) with zero repo paths or hidden context:
   ```console
   npm run writing:pack -- src/content/blog/<slug>.mdx
   ```
2. Feed that extracted text alone to a fresh reviewer or agent with **no repository access, no web search, and no prior context**.
3. The blind reviewer flags every spot where a smart generalist reader (imagine someone clicking the link from LinkedIn) would stumble or lose interest, across five buckets:
   - **Unexplained jargon or acronyms:** any metric, code, flag, model, or standard (such as `WCAG AAA`, `RRF`, `IoU`, `OKLCH C`) that appears on a chart, reference line, or heading without immediate plain-English meaning.
   - **Missing claim-to-evidence flow:** sections that pile up pedantic facts instead of opening with a crisp statement, idea, or question and answering it with evidence.
   - **Meta-copy or unnatural phrasing:** text that narrates UI widgets, echoes instructions, uses awkward scale words, or reads like AI filler.
   - **Ambiguous or ungrounded leap:** a comparison or number where the reader cannot tell what is compared or why it matters.
   - **Distracting insider detail:** implementation trivia that adds noise without advancing the main point.
4. For every flag, make an explicit editorial call:
   - **CUT** if the detail distracts from the story.
   - **REWRITE IN PLAIN ENGLISH** if the concept matters, using natural reference labels on charts and a direct claim-to-evidence paragraph.
5. Re-run until zero high-severity gaps remain, and verify the rendered page (top, middle, and bottom) with `node scripts/verify-ui.mjs`.
