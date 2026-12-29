import { randomBytes } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { renderDiagram } from "./render.mjs";
import { validateDiagram } from "./schema.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");
const DEFAULT_SRC_DIR = path.join(REPO_ROOT, "src/diagrams/projects");
const DEFAULT_OUT_DIR = path.join(REPO_ROOT, "public/diagrams/projects");
const DEFAULT_SUITES = [
  { srcDir: "src/diagrams/projects", outDir: "public/diagrams/projects" },
  { srcDir: "src/diagrams/blog/rag-eval", outDir: "public/blog/rag-eval" },
  { srcDir: "src/diagrams/blog/k3s-media", outDir: "public/blog/k3s-media" },
  { srcDir: "src/diagrams/blog/robot-eval", outDir: "public/blog/robot-eval" },
  { srcDir: "src/diagrams/blog/assistant", outDir: "public/blog/assistant" },
  { srcDir: "src/diagrams/blog/mutual-machines", outDir: "public/blog/mutual-machines" },
];

function writeFileAtomic(targetPath, content) {
  const rand = randomBytes(6).toString("hex");
  const tmpPath = `${targetPath}.tmp.${process.pid}.${rand}`;
  try {
    writeFileSync(tmpPath, content, "utf8");
    renameSync(tmpPath, targetPath);
  } catch (error) {
    try {
      unlinkSync(tmpPath);
    } catch {}
    throw error;
  }
}

function formatSummaryTable(rows) {
  const headers = ["id", "nodes", "edges", "status"];
  const stringRows = rows.map((row) => [
    row.id,
    String(row.nodes),
    String(row.edges),
    row.status,
  ]);
  const widths = headers.map((header, idx) =>
    Math.max(header.length, ...stringRows.map((row) => row[idx].length)),
  );
  const formatLine = (cols) => cols.map((col, idx) => col.padEnd(widths[idx])).join(" | ");
  const divider = widths.map((w) => "-".repeat(w)).join("-+-");
  return [formatLine(headers), divider, ...stringRows.map(formatLine)].join("\n");
}

export function buildDiagrams({
  srcDir = DEFAULT_SRC_DIR,
  outDir = DEFAULT_OUT_DIR,
  check = false,
} = {}) {
  if (!existsSync(srcDir)) {
    return {
      ok: false,
      rows: [],
      errors: [`Source directory not found: ${srcDir}`],
    };
  }

  const files = readdirSync(srcDir)
    .filter((name) => name.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b));

  const errors = [];
  const parsedSpecs = [];
  const seenIds = new Map();

  for (const file of files) {
    const filePath = path.join(srcDir, file);
    let spec;
    try {
      spec = JSON.parse(readFileSync(filePath, "utf8"));
    } catch (error) {
      errors.push(`${file}: invalid JSON (${error.message})`);
      continue;
    }

    const result = validateDiagram(spec);
    if (!result.ok) {
      for (const err of result.errors) {
        errors.push(`${file}: ${err}`);
      }
      continue;
    }

    if (seenIds.has(spec.id)) {
      errors.push(`${file}: duplicate diagram id "${spec.id}" (already defined in ${seenIds.get(spec.id)})`);
      continue;
    }
    seenIds.set(spec.id, file);
    parsedSpecs.push({ file, spec, stats: result.stats });
  }

  if (errors.length > 0) {
    return { ok: false, rows: [], errors };
  }

  if (!check) {
    mkdirSync(outDir, { recursive: true });
  }

  const rows = [];
  let hasCheckMismatch = false;

  for (const { spec, stats } of parsedSpecs) {
    const rendered = renderDiagram(spec);
    const outPath = path.join(outDir, `${spec.id}.svg`);
    const exists = existsSync(outPath);
    const existing = exists ? readFileSync(outPath, "utf8") : null;
    const matches = exists && existing === rendered;

    let status;
    if (check) {
      if (!exists) {
        status = "missing";
        hasCheckMismatch = true;
      } else if (!matches) {
        status = "stale";
        hasCheckMismatch = true;
      } else {
        status = "ok";
      }
    } else if (matches) {
      status = "unchanged";
    } else {
      writeFileAtomic(outPath, rendered);
      status = "written";
    }

    rows.push({
      id: spec.id,
      nodes: stats.nodes,
      edges: stats.edges,
      status,
    });
  }

  return {
    ok: !hasCheckMismatch,
    rows,
    errors: hasCheckMismatch
      ? rows
          .filter((row) => row.status !== "ok")
          .map((row) => `${row.id}.svg is ${row.status}`)
      : [],
  };
}

function main() {
  const { values } = parseArgs({
    options: {
      check: { type: "boolean", default: false },
      src: { type: "string" },
      out: { type: "string" },
    },
    strict: true,
  });

  const suites =
    values.src || values.out
      ? [
          {
            srcDir: values.src ? path.resolve(values.src) : DEFAULT_SRC_DIR,
            outDir: values.out ? path.resolve(values.out) : DEFAULT_OUT_DIR,
          },
        ]
      : DEFAULT_SUITES.map((s) => ({
          srcDir: path.join(REPO_ROOT, s.srcDir),
          outDir: path.join(REPO_ROOT, s.outDir),
        }));

  const allRows = [];
  const allErrors = [];

  for (const suite of suites) {
    const result = buildDiagrams({
      srcDir: suite.srcDir,
      outDir: suite.outDir,
      check: values.check,
    });
    allRows.push(...result.rows);
    allErrors.push(...result.errors);
  }

  if (allRows.length > 0) {
    process.stdout.write(`${formatSummaryTable(allRows)}\n`);
  }

  if (allErrors.length > 0) {
    for (const err of allErrors) {
      process.stderr.write(`error: ${err}\n`);
    }
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
