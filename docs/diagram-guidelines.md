# Architecture diagram guidelines

These guidelines define the visual system for every portfolio project diagram and technical architecture illustration in this repository. They encode editorial clarity inspired by The Neural Maze and Andrej Karpathy's technical write-ups, harmonized with the site's Rosé Pine palette.

## Core principles

1. **One glance, one architecture.** A reader should understand the system's data flow in under three seconds. Show the major stages and boundaries, not every helper function or flag.
2. **Icons before prose.** Use recognizable technology and domain icons (Kubernetes, PyTorch, Docker, AWS, Postgres, GPU, LLM, CT scan, MRI) so readers spot familiar primitives immediately instead of scanning dense text boxes.
3. **Hard complexity budgets.** Automated validation in `scripts/diagrams/schema.mjs` rejects diagrams that exceed these limits:
   - Canvas: fixed `960x540` (`16:9` aspect ratio) so every cover fills its portfolio card cleanly without cropping or letterboxing.
   - Safe margin: at least `24px` padding on all sides (`x` in `24..936`, `y` in `24..516`).
   - Nodes: `3` to `10` nodes per diagram (prefer iconic visual nodes and branching flows over bullet lists inside boxes).
   - Edges: at most `14` edges per diagram.
   - Copy length: `1` to `3` words per node title (hard cap `4`), at most `5` words per node subtitle, and at most `4` words per edge label.
   - Geometry: zero overlapping node bounding boxes (`>= 12px` separation).
   - No duplicate card titles: do not put the project's full title banner inside the diagram, because the portfolio card renders the title directly beneath the cover.

## Color system

Every diagram uses the site's dark Rosé Pine base (`#191724`) and card surface (`#1f1d2e`) so covers sit natively inside dark cards without white-box glare.

| Role | Accent | Use for |
| --- | --- | --- |
| `input` | `#ebbcba` (Rose) | User requests, raw media, PDFs, clinical scans, inbox streams |
| `model` | `#9ccfd8` (Foam) | LLMs, VLMs, embeddings, vision transformers, fusion heads |
| `compute` | `#c4a7e7` (Iris) | Services, agents, routers, APIs, CI pipelines, orchestrators |
| `store` | `#f6c177` (Gold) | Databases, vector stores, shared volumes, model registries |
| `output` | `#58b786` (Sage) | Evaluations, predictions, traces, scores, streams |

Brand and domain icons inside node icon plates may use their recognizable colors (for example Kubernetes `#326ce5`, PyTorch `#ee4c2c`, Docker `#2496ed`, AWS `#ff9900`, Postgres `#4f86c6`) tinted for dark backgrounds so recognition stays instant.

## Layout and connectors

- Flow reads left to right (or top to bottom for multimodal fan-in merging left to right).
- Use `zones` sparingly (at most 2 per diagram) with subtle dashed borders (`#3a374c`) to mark real trust or runtime boundaries (such as `k3s Homelab` or `AWS Cloud`).
- Use orthogonal straight lines with uniform rounded corners for all flows (shared bus stems for fan-out and fan-in, single-corner L-bends for 90-degree turns, and rounded U-bridges for same-side jumps).
- Use solid connectors for synchronous data flow and dashed connectors for async telemetry, VPN tunnels, or feedback loops.
- Put edge labels inside dark rounded pills (`#191724` fill, `#3a374c` border) so labels never collide with connector paths.

## Authoring workflow

1. Add or edit a declarative JSON spec in `src/diagrams/projects/<slug>.json`.
2. Validate and compile all diagrams into `public/diagrams/projects/<slug>.svg`:
   ```console
   npm run diagrams
   ```
3. Run checks without writing files:
   ```console
   npm run diagrams:check
   ```
4. Inspect the rendered portfolio cards in headless Chrome across desktop and mobile viewports before shipping.
