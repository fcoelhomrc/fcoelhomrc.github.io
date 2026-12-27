# Blind-reader editorial audit

A writer who just spent weeks inside a codebase suffers from the curse of knowledge. Internal flag names, dataset jargon, evaluation metrics, and architecture shortcuts feel obvious to the author and drop out of nowhere for a first-time reader.

## How the blind-reader check works

1. Extract only the reader-facing surface of a post (title, description, prose, diagram captions, chart titles/subtitles, and `ExampleCard` rows) with zero repo paths or hidden context:
   ```console
   npm run writing:pack -- src/content/blog/<slug>.mdx
   ```
2. Feed that extracted text alone to a fresh reviewer or agent with **no repository access, no web search, and no prior context**.
3. The blind reviewer flags every spot where a smart generalist software/ML engineer would stumble, sorted into three buckets:
   - **Dropped out of nowhere:** a metric, flag, model, dataset, protocol, or architecture detail that appears without being introduced.
   - **Ambiguous or ungrounded:** a comparison, number, or causal leap where the reader cannot tell what is being compared or why it follows.
   - **Distracting insider detail:** implementation trivia that adds cognitive load without advancing the main point of the post.
4. For every flag, make an explicit editorial call:
   - **CUT** if the detail distracts from the core story.
   - **CONTEXTUALIZE** if the detail earns its keep — introduce it in one plain sentence inline, or show it visually in an `ExampleCard`, table, or diagram.
5. Re-run a fresh blind reader on the revised text until zero high-severity gaps remain.
