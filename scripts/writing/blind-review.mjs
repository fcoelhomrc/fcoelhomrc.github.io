import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function extractFrontmatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { meta, body: match[2] };
}

function summarizeComponentBlocks(body) {
  let out = body;

  out = out.replace(/^import\s+.*$/gm, "");
  out = out.replace(/^export\s+const\s+[\s\S]*?^\];\n?/gm, "");
  out = out.replace(/<SeriesNav[\s\S]*?\/>/g, "");

  out = out.replace(/<Diagram\b([\s\S]*?)\/>/g, (_, attrs) => {
    const alt = attrs.match(/alt="([^"]*)"/)?.[1] ?? "";
    const caption = attrs.match(/caption="([^"]*)"/)?.[1] ?? "";
    return `\n[FIGURE: ${caption || alt}]\n(Visual shows: ${alt})\n`;
  });

  out = out.replace(/<BarChart\b([\s\S]*?)\/>/g, (_, attrs) => {
    const title = attrs.match(/title="([^"]*)"/)?.[1] ?? "";
    const subtitle = attrs.match(/subtitle="([^"]*)"/)?.[1] ?? "";
    return `\n[CHART: ${title}]\n(${subtitle})\n`;
  });

  out = out.replace(/<ForestPlot\b([\s\S]*?)\/>/g, (_, attrs) => {
    const title = attrs.match(/title="([^"]*)"/)?.[1] ?? "";
    const subtitle = attrs.match(/subtitle="([^"]*)"/)?.[1] ?? "";
    return `\n[PLOT: ${title}]\n(${subtitle})\n`;
  });

  out = out.replace(/<LineChart\b([\s\S]*?)\/>/g, (_, attrs) => {
    const title = attrs.match(/title="([^"]*)"/)?.[1] ?? "";
    const subtitle = attrs.match(/subtitle="([^"]*)"/)?.[1] ?? "";
    return `\n[LINE CHART: ${title}]\n(${subtitle})\n`;
  });

  out = out.replace(/<ExampleCard\b([\s\S]*?)\/>/g, (_, attrs) => {
    const label = attrs.match(/label="([^"]*)"/)?.[1] ?? "";
    const title = attrs.match(/title="([^"]*)"/)?.[1] ?? "";
    const caption = attrs.match(/caption=(?:"([^"]*)"|\{'([^']*)'\})/);
    const rows = [...attrs.matchAll(/\{\s*key:\s*"([^"]*)",\s*value:\s*"([^"]*)"/g)].map(
      (m) => `  - ${m[1]}: ${m[2]}`,
    );
    const capText = caption ? `\n  Caption: ${caption[1] ?? caption[2]}` : "";
    return `\n[EXAMPLE CARD (${label}): ${title}]\n${rows.join("\n")}${capText}\n`;
  });

  out = out.replace(/<PaletteStrip\b([\s\S]*?)\/>/g, (_, attrs) => {
    const label = attrs.match(/label="([^"]*)"/)?.[1] ?? "";
    const title = attrs.match(/title="([^"]*)"/)?.[1] ?? "";
    const caption = attrs.match(/caption="([^"]*)"/)?.[1] ?? "";
    return `\n[PALETTE STRIP (${label}): ${title}]\n(${caption})\n`;
  });

  out = out.replace(/<OklchGuide\b[\s\S]*?\/>/g, "\n[VISUAL PRIMER: OKLCH Lightness bar (0-1), Chroma bar (0-0.22), and 0-360° Hue wheel plotting Rosé Pine accents and the empty 110-180° green wedge]\n");

  out = out.replace(/<ThemeScatter\b([\s\S]*?)\/>/g, (_, attrs) => {
    const title = attrs.match(/title="([^"]*)"/)?.[1] ?? "";
    const subtitle = attrs.match(/subtitle="([^"]*)"/)?.[1] ?? "";
    return `\n[SCATTER PLOT: ${title}]\n(${subtitle})\n`;
  });

  return out.replace(/\n{3,}/g, "\n\n").trim();
}

export function extractReaderView(mdxSource) {
  const { meta, body } = extractFrontmatter(mdxSource);
  const cleanBody = summarizeComponentBlocks(body);
  return [
    `TITLE: ${meta.title ?? "(untitled)"}`,
    `SUBTITLE: ${meta.description ?? ""}`,
    "",
    cleanBody,
  ].join("\n");
}

export function buildBlindPrompt(mdxSource) {
  const readerText = extractReaderView(mdxSource);
  return [
    "You are a blind reader auditing a public technical blog post.",
    "You have ZERO access to the author's codebase or prior notes.",
    "Assume you are a strong generalist software/ML engineer reading ONLY the article text below for the first time.",
    "",
    "Identify every place where:",
    "1. DROPPED_OUT_OF_NOWHERE: A term, acronym, metric, dataset, CLI flag, architecture name, or mechanism appears without being introduced or explained.",
    "2. AMBIGUOUS_OR_UNGROUNDED: A number, comparison, or cause-and-effect jump leaves the reader unsure what is compared to what or why.",
    "3. DISTRACTING_DETAIL: An insider implementation detail adds clutter without advancing the main takeaway.",
    "",
    "For each finding return:",
    "- Severity: HIGH | MEDIUM",
    "- Category: DROPPED_OUT_OF_NOWHERE | AMBIGUOUS_OR_UNGROUNDED | DISTRACTING_DETAIL",
    "- Quote: exact short phrase from the text",
    "- Problem: 1 sentence explaining why a first-time reader stumbles",
    "- Action: CUT (if distracting) or CONTEXTUALIZE (how to introduce it in plain words or a visual)",
    "",
    "Be strict and concrete. Do not nitpick style or invent problems that are already clearly explained in the text.",
    "",
    "--- ARTICLE START ---",
    readerText,
    "--- ARTICLE END ---",
  ].join("\n");
}

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const fileArg = process.argv[2];
  const mode = process.argv.includes("--reader-only") ? "reader" : "prompt";
  if (!fileArg) {
    process.stderr.write("usage: node scripts/writing/blind-review.mjs <post.mdx> [--reader-only]\n");
    process.exit(1);
  }
  const source = readFileSync(path.resolve(fileArg), "utf8");
  process.stdout.write(`${mode === "reader" ? extractReaderView(source) : buildBlindPrompt(source)}\n`);
}
