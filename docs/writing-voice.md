# Writing voice and humanizer guide

Every blog post on this site combines factual technical writing with `blader/humanizer` voice principles so posts read like an engineer sharing real notes instead of a model summarizing a spec.

## Voice rules

1. **Write in first person with a point of view.** Say "I", "my desktop", and what actually surprised, broke, or annoyed you. Do not hide behind neutral textbook phrasing.
2. **Vary sentence length aggressively (burstiness).** Mix a five-word punchline next to a longer explanation. Break up metronome paragraphs where every sentence runs 15 to 20 words.
3. **Use normal contractions.** Write "don't", "can't", "it's", "didn't", and "won't" wherever you would say them out loud.
4. **Kill LLM structural templates.** Never open with "This post explains...", "In this guide...", or a neat two-clause thesis statement. Never use robotic scaffolding like "Two operational rules keep...", "This imposed three constraints:", "The deciding piece is...", "One caveat applies...", or tidy sign-offs like "Next, part 6 tests whether...".
5. **Explain fundamentals like a colleague, not a glossary.** Introduce concepts (chunking, BM25, RRF, `NetworkPolicy`, hardlinks, `traceparent`) inline where the story needs them, in plain words.
6. **Show concrete examples visually.** Use `<ExampleCard />` (`src/components/viz/ExampleCard.astro`) to illustrate real test cases, ranked search results, judge verdicts, or decision trees visually instead of burying them in walls of prose.
7. **Link external docs and papers on first mention.** When naming a tool, library, or protocol (such as Ragas, Docling, k3s, NixOS, vLLM, llama.cpp, MCP, MLflow, or OpenTelemetry), link directly to its official documentation on first mention in each post.
8. **Protect every fact.** Keep every number, command, repo link, and negative result exact. Never invent benchmarks or pad uncertainty with hype.

## Self-audit before shipping any post

After drafting, read the post out loud mentally and ask: "Which sentence here still sounds like an LLM wrote it?" Rewrite those exact lines before committing.
