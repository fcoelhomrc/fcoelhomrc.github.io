import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { ICON_NAMES, ICONS } from "./icons.mjs";
import { renderDiagram } from "./render.mjs";
import { validateDiagram } from "./schema.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILD_SCRIPT = path.join(__dirname, "build.mjs");

const EXPECTED_ICONS = [
  "kubernetes",
  "docker",
  "aws",
  "pytorch",
  "postgres",
  "terraform",
  "llm",
  "vlm",
  "agent",
  "mcp",
  "gpu",
  "robot",
  "camera",
  "pdf",
  "search",
  "vector-db",
  "mail",
  "vault",
  "tv",
  "vpn",
  "server",
  "tag",
  "api",
  "cloud",
  "mri",
  "ct-scan",
  "pathology",
  "chart",
  "eval",
];

function makeValidSpec(overrides = {}) {
  return {
    id: "homelab-agent",
    alt: 'Homelab AI agent pipeline with <MCP> & "k3s" tools',
    zones: [
      {
        id: "k3s",
        label: "k3s Homelab",
        icon: "kubernetes",
        x: 40,
        y: 40,
        w: 880,
        h: 460,
        tint: "pine",
      },
    ],
    nodes: [
      {
        id: "mail",
        title: "Mail & Notes",
        subtitle: "IMAP + Vault",
        icon: "mail",
        role: "input",
        x: 72,
        y: 220,
        w: 176,
        h: 100,
      },
      {
        id: "agent",
        title: "AI Agent",
        subtitle: "Hermes + MCP",
        icon: "agent",
        badgeIcon: "kubernetes",
        role: "compute",
        x: 392,
        y: 220,
        w: 176,
        h: 100,
      },
      {
        id: "store",
        title: "Vector Store",
        subtitle: "pgvector <v0.7>",
        icon: "vector-db",
        badgeIcon: "postgres",
        role: "store",
        x: 712,
        y: 220,
        w: 176,
        h: 100,
      },
    ],
    edges: [
      {
        from: "mail",
        to: "agent",
        fromAnchor: "right",
        toAnchor: "left",
        label: "MCP & tools",
        step: 1,
        style: "solid",
        curve: 0,
        bidirectional: false,
      },
      {
        from: "agent",
        to: "store",
        fromAnchor: "right",
        toAnchor: "left",
        label: "Embed <768d>",
        step: 2,
        style: "dashed",
        curve: -24,
        bidirectional: true,
      },
    ],
    ...overrides,
  };
}

function makeTempDirs(t) {
  const root = mkdtempSync(path.join(os.tmpdir(), "diagram-build-test-"));
  const srcDir = path.join(root, "src");
  const outDir = path.join(root, "out");
  mkdirSync(srcDir, { recursive: true });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return { root, srcDir, outDir };
}

function runCli(args) {
  return spawnSync(process.execPath, [BUILD_SCRIPT, ...args], {
    encoding: "utf8",
  });
}

test("icon registry exposes all 29 required icons without nested <svg> tags", () => {
  for (const name of EXPECTED_ICONS) {
    assert.ok(ICON_NAMES.has(name), `missing icon name: ${name}`);
    const entry = ICONS[name];
    assert.ok(entry && typeof entry.color === "string" && entry.color.startsWith("#"));
    assert.ok(typeof entry.svg === "string" && entry.svg.length > 0);
    assert.ok(!entry.svg.includes("<svg"), `${name} must not contain nested <svg>`);
  }
});

test("valid spec passes validation and renders deterministic escaped SVG", () => {
  const spec = makeValidSpec();
  const validation = validateDiagram(spec);
  assert.equal(validation.ok, true);
  assert.deepEqual(validation.errors, []);
  assert.deepEqual(validation.stats, { nodes: 3, edges: 2, zones: 1 });

  const svgA = renderDiagram(spec);
  const svgB = renderDiagram(spec);
  assert.equal(svgA, svgB);

  assert.match(svgA, /^<svg\b[^>]*viewBox="0 0 960 540"/);
  assert.match(svgA, /<\/svg>\n$/);
  assert.ok(svgA.includes('fill="#191724"'));
  assert.ok(svgA.includes('id="dot-grid"'));
  assert.ok(svgA.includes('fill="#ebbcba"'));
  assert.ok(svgA.includes('fill="#c4a7e7"'));
  assert.ok(svgA.includes('fill="#f6c177"'));
  assert.ok(svgA.includes('color="#4e8ef7"'));
  assert.ok(svgA.includes('color="#5b9bd5"'));
  assert.ok(svgA.includes('marker-start="url(#arrow-start)"'));
  assert.ok(svgA.includes('marker-end="url(#arrow-end)"'));
  assert.ok(svgA.includes("Mail &amp; Notes"));
  assert.ok(svgA.includes("pgvector &lt;v0.7&gt;"));
  assert.ok(svgA.includes("MCP &amp; tools"));
  assert.ok(svgA.includes("Embed &lt;768d&gt;"));
  assert.ok(svgA.includes("Homelab AI agent pipeline with &lt;MCP&gt; &amp; &quot;k3s&quot; tools"));
  assert.ok(!svgA.includes("<MCP>"));
});

test("validateDiagram rejects node count below 3 or above 10", () => {
  const tooFew = makeValidSpec({
    nodes: makeValidSpec().nodes.slice(0, 2),
    edges: [],
  });
  assert.equal(validateDiagram(tooFew).ok, false);

  const elevenNodes = Array.from({ length: 11 }, (_, idx) => ({
    id: `n${idx}`,
    title: `Node ${idx}`,
    icon: "server",
    role: "compute",
    x: 24 + (idx % 4) * 210,
    y: 24 + Math.floor(idx / 4) * 140,
    w: 176,
    h: 90,
  }));
  const tooMany = makeValidSpec({ nodes: elevenNodes, edges: [] });
  assert.equal(validateDiagram(tooMany).ok, false);
});

test("validateDiagram rejects more than 14 edges and more than 3 zones", () => {
  const nodes = Array.from({ length: 5 }, (_, idx) => ({
    id: `n${idx}`,
    title: `Node ${idx}`,
    icon: "api",
    role: "compute",
    x: 40 + (idx % 3) * 260,
    y: 60 + Math.floor(idx / 3) * 200,
    w: 176,
    h: 100,
  }));
  const fifteenEdges = Array.from({ length: 15 }, (_, idx) => ({
    from: `n${idx % 5}`,
    to: `n${(idx + 1 + Math.floor(idx / 5)) % 5}`,
  }));
  assert.equal(validateDiagram(makeValidSpec({ nodes, edges: fifteenEdges })).ok, false);

  const fourZones = Array.from({ length: 4 }, (_, idx) => ({
    id: `z${idx}`,
    label: `Zone ${idx}`,
    x: 20 + idx * 220,
    y: 20,
    w: 200,
    h: 100,
  }));
  assert.equal(validateDiagram(makeValidSpec({ zones: fourZones })).ok, false);
});

test("validateDiagram enforces word budgets on titles, subtitles, edge labels, and zone labels", () => {
  const longTitle = makeValidSpec();
  longTitle.nodes[0].title = "One Two Three Four Five";
  assert.equal(validateDiagram(longTitle).ok, false);

  const longSubtitle = makeValidSpec();
  longSubtitle.nodes[0].subtitle = "One Two Three Four Five Six";
  assert.equal(validateDiagram(longSubtitle).ok, false);

  const longEdgeLabel = makeValidSpec();
  longEdgeLabel.edges[0].label = "Way Too Many Words Here";
  assert.equal(validateDiagram(longEdgeLabel).ok, false);

  const longZoneLabel = makeValidSpec();
  longZoneLabel.zones[0].label = "Zone With Five Long Words";
  assert.equal(validateDiagram(longZoneLabel).ok, false);
});

test("validateDiagram rejects unknown icons, invalid roles, and invalid edges", () => {
  const badIcon = makeValidSpec();
  badIcon.nodes[0].icon = "nonexistent-icon";
  assert.equal(validateDiagram(badIcon).ok, false);

  const badBadge = makeValidSpec();
  badBadge.nodes[1].badgeIcon = "unknown-badge";
  assert.equal(validateDiagram(badBadge).ok, false);

  const badZoneIcon = makeValidSpec();
  badZoneIcon.zones[0].icon = "unknown-zone-icon";
  assert.equal(validateDiagram(badZoneIcon).ok, false);

  const badRole = makeValidSpec();
  badRole.nodes[0].role = "database";
  assert.equal(validateDiagram(badRole).ok, false);

  const selfEdge = makeValidSpec();
  selfEdge.edges[0] = { from: "mail", to: "mail" };
  assert.equal(validateDiagram(selfEdge).ok, false);

  const badStep = makeValidSpec();
  badStep.edges[0].step = 10;
  assert.equal(validateDiagram(badStep).ok, false);
});

test("validateDiagram enforces canvas bounds and 12px node gap", () => {
  const outLeft = makeValidSpec();
  outLeft.nodes[0].x = 20;
  assert.equal(validateDiagram(outLeft).ok, false);

  const outRight = makeValidSpec();
  outRight.nodes[2].x = 761;
  assert.equal(validateDiagram(outRight).ok, false);

  const outBottom = makeValidSpec();
  outBottom.nodes[2].y = 420;
  assert.equal(validateDiagram(outBottom).ok, false);

  const overlapping = makeValidSpec();
  overlapping.nodes[1].x = overlapping.nodes[0].x + 176 + 11;
  overlapping.nodes[1].y = overlapping.nodes[0].y;
  assert.equal(validateDiagram(overlapping).ok, false);

  const exactGap = makeValidSpec();
  exactGap.nodes[1].x = exactGap.nodes[0].x + 176 + 12;
  exactGap.nodes[1].y = exactGap.nodes[0].y;
  assert.equal(validateDiagram(exactGap).ok, true);
});

test("build CLI is idempotent and --check catches stale or missing outputs", (t) => {
  const { srcDir, outDir } = makeTempDirs(t);
  const spec = makeValidSpec();
  writeFileSync(path.join(srcDir, `${spec.id}.json`), JSON.stringify(spec, null, 2));

  const first = runCli(["--src", srcDir, "--out", outDir]);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /homelab-agent\s+\|\s+3\s+\|\s+2\s+\|\s+written/);

  const outFile = path.join(outDir, `${spec.id}.svg`);
  assert.equal(existsSync(outFile), true);
  const firstSvg = readFileSync(outFile, "utf8");

  const second = runCli(["--src", srcDir, "--out", outDir]);
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /homelab-agent\s+\|\s+3\s+\|\s+2\s+\|\s+unchanged/);
  assert.equal(readFileSync(outFile, "utf8"), firstSvg);

  const checkOk = runCli(["--src", srcDir, "--out", outDir, "--check"]);
  assert.equal(checkOk.status, 0, checkOk.stderr);
  assert.match(checkOk.stdout, /homelab-agent\s+\|\s+3\s+\|\s+2\s+\|\s+ok/);

  writeFileSync(outFile, `${firstSvg}<!-- drifted -->`);
  const checkStale = runCli(["--src", srcDir, "--out", outDir, "--check"]);
  assert.equal(checkStale.status, 1);
  assert.match(checkStale.stdout, /homelab-agent\s+\|\s+3\s+\|\s+2\s+\|\s+stale/);

  unlinkSync(outFile);
  const checkMissing = runCli(["--src", srcDir, "--out", outDir, "--check"]);
  assert.equal(checkMissing.status, 1);
  assert.match(checkMissing.stdout, /homelab-agent\s+\|\s+3\s+\|\s+2\s+\|\s+missing/);
});

test("build CLI fails fast on invalid specs without writing output", (t) => {
  const { srcDir, outDir } = makeTempDirs(t);
  const invalid = makeValidSpec({ nodes: makeValidSpec().nodes.slice(0, 2), edges: [] });
  writeFileSync(path.join(srcDir, `${invalid.id}.json`), JSON.stringify(invalid, null, 2));

  const res = runCli(["--src", srcDir, "--out", outDir]);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /nodes count/);
  assert.equal(existsSync(path.join(outDir, `${invalid.id}.svg`)), false);
});

test("fan-out and fan-in render orthogonal rounded buses with shared stems and single fan-in arrowhead", () => {
  const spec = {
    id: "bus-routing",
    alt: "Fan-out and fan-in bus routing check",
    nodes: [
      { id: "src", title: "Source", icon: "api", role: "input", x: 40, y: 220, w: 160, h: 100 },
      { id: "top", title: "Top", icon: "server", role: "compute", x: 380, y: 80, w: 160, h: 90 },
      { id: "mid", title: "Mid", icon: "server", role: "compute", x: 380, y: 225, w: 160, h: 90 },
      { id: "bot", title: "Bot", icon: "server", role: "compute", x: 380, y: 370, w: 160, h: 90 },
      { id: "dst", title: "Sink", icon: "chart", role: "output", x: 720, y: 220, w: 160, h: 100 },
    ],
    edges: [
      { from: "src", to: "top", fromAnchor: "right", toAnchor: "left" },
      { from: "src", to: "mid", fromAnchor: "right", toAnchor: "left" },
      { from: "src", to: "bot", fromAnchor: "right", toAnchor: "left" },
      { from: "top", to: "dst", fromAnchor: "right", toAnchor: "left" },
      { from: "mid", to: "dst", fromAnchor: "right", toAnchor: "left" },
      { from: "bot", to: "dst", fromAnchor: "right", toAnchor: "left" },
    ],
  };

  assert.equal(validateDiagram(spec).ok, true);
  const svg = renderDiagram(spec);
  const edgesBlock = svg.match(/<g class="dm-edges">([\s\S]*?)<\/g>/)?.[1] ?? "";
  assert.ok(edgesBlock.includes(" Q "), "orthogonal fan-out/fan-in should use rounded quadratic corners");
  assert.ok(!edgesBlock.includes(" C "), "orthogonal fan-out/fan-in should not emit cubic S-curves");

  const arrowCount = (edgesBlock.match(/marker-end="url\(#arrow-end\)"/g) ?? []).length;
  assert.equal(arrowCount, 4, "3 fan-out targets + 1 deduplicated fan-in arrowhead = 4 markers");
});

test("L-bend and same-side bridge edges render orthogonal rounded corners without cubic overshoot", () => {
  const spec = {
    id: "corner-bridge",
    alt: "Orthogonal L-bend and U-bridge routing check",
    nodes: [
      { id: "a", title: "Alpha", icon: "api", role: "input", x: 40, y: 120, w: 160, h: 100 },
      { id: "b", title: "Beta", icon: "server", role: "compute", x: 340, y: 340, w: 160, h: 100 },
      { id: "c", title: "Gamma", icon: "chart", role: "output", x: 640, y: 120, w: 160, h: 100 },
    ],
    edges: [
      { from: "a", to: "b", fromAnchor: "bottom", toAnchor: "left", label: "l-bend" },
      { from: "a", to: "c", fromAnchor: "top", toAnchor: "top", curve: 70, label: "u-bridge" },
    ],
  };

  assert.equal(validateDiagram(spec).ok, true);
  const svg = renderDiagram(spec);
  const edgesBlock = svg.match(/<g class="dm-edges">([\s\S]*?)<\/g>/)?.[1] ?? "";
  assert.ok(edgesBlock.includes(" Q "), "L-bend and U-bridge should use rounded Q corners");
  assert.ok(!edgesBlock.includes(" C "), "L-bend and U-bridge should not emit cubic Bezier curves");
});
