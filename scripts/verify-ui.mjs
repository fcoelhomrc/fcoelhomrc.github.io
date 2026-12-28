#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".json": "application/json",
};

const args = process.argv.slice(2);
let outDir = path.join(os.tmpdir(), "portfolio-ui-verify");
let strictAudit = false;
const routes = [];
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--out" && args[i + 1]) {
    outDir = path.resolve(args[i + 1]);
    i += 1;
  } else if (args[i] === "--all") {
    const blogDir = path.resolve("src/content/blog");
    routes.push("/", "/blog/");
    for (const f of fs.readdirSync(blogDir).filter((x) => x.endsWith(".mdx")).sort()) {
      const src = fs.readFileSync(path.join(blogDir, f), "utf8");
      if (/^draft:\s*true\b/m.test(src.split("---")[1] ?? "")) continue;
      routes.push(`/blog/${f.replace(/\.mdx$/, "")}/`);
    }
  } else if (args[i] === "--strict") {
    strictAudit = true;
  } else {
    routes.push(args[i]);
  }
}
if (routes.length === 0) {
  routes.push("/blog/why-rose-pine-is-the-best-theme/");
}

const distDir = path.resolve("dist");
if (!fs.existsSync(distDir)) {
  console.error("Missing dist/. Run npm run build first.");
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const server = http.createServer((req, res) => {
  const reqPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let fp = path.join(distDir, reqPath === "/" ? "index.html" : reqPath);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) {
    fp = path.join(fp, "index.html");
  }
  if (!fs.existsSync(fp)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(fp).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
  fs.createReadStream(fp).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "cdp-verify-"));

const chrome = spawn(
  "google-chrome",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--remote-debugging-port=0",
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
    `--user-data-dir=${profileDir}`,
    "about:blank",
  ],
  {
    env: {
      ...process.env,
      HOME: "/tmp",
      XDG_CONFIG_HOME: "/tmp/xdg-config",
      XDG_DATA_HOME: "/tmp/xdg-data",
      XDG_CACHE_HOME: "/tmp/xdg-cache",
    },
  },
);

const wsUrl = await new Promise((resolve, reject) => {
  let buf = "";
  chrome.stderr.on("data", (d) => {
    buf += d.toString();
    const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) resolve(m[1]);
  });
  setTimeout(() => reject(new Error(`Chrome CDP start timeout: ${buf}`)), 12000);
});

const cdpPort = new URL(wsUrl).port;
const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));

let nextId = 0;
const consoleErrors = [];
const pageErrors = [];

ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.method === "Runtime.exceptionThrown") {
    pageErrors.push(msg.params?.exceptionDetails?.text ?? "Uncaught exception");
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
    const text = (msg.params.args ?? []).map((a) => a.value ?? a.description ?? "").join(" ");
    if (!text.includes("ERR_NAME_NOT_RESOLVED")) consoleErrors.push(text);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    const onMsg = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener("message", onMsg);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    };
    ws.addEventListener("message", onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");
await send("Runtime.enable");

const auditScript = `(() => {
  const issues = [];
  const isVisible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0";
  };

  // 1. Check horizontal overflow inside non-scrollable UI boxes (cards, keys, values, nav, pills)
  const checkOverflowSel = [
    ".ex-key", ".ex-val", ".ex-head", ".ex-badge",
    ".pal-chip", ".pal-lch", ".pal-row",
    ".land-item", ".land-col", ".leak-panel",
    ".cm-cell", ".cm-head", ".cm-stats",
    ".author-card", ".author-card-main", ".author-card-role",
    ".card", ".series", ".nav"
  ].join(",");
  for (const el of document.querySelectorAll(checkOverflowSel)) {
    if (!isVisible(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.overflowX === "auto" || cs.overflowX === "scroll") continue;
    if (el.scrollWidth > el.clientWidth + 2) {
      issues.push({
        kind: "box-overflow",
        sel: el.className || el.tagName,
        text: (el.innerText || "").trim().slice(0, 50),
        delta: Math.round(el.scrollWidth - el.clientWidth),
      });
    }
  }

  // 2. Check sibling collisions inside grid/flex rows (e.g. .ex-row, .cm-row, .pal-row, .author-card)
  for (const row of document.querySelectorAll(".ex-row, .pal-row, .pal-lch, .cm-row, .author-card, .leak-panel-head, .card-header")) {
    if (!isVisible(row)) continue;
    const kids = Array.from(row.children).filter(isVisible);
    for (let i = 0; i < kids.length; i++) {
      const a = kids[i].getBoundingClientRect();
      // Also check text node visual bounds vs next sibling
      const rangeA = document.createRange();
      rangeA.selectNodeContents(kids[i]);
      const textRectA = rangeA.getBoundingClientRect();
      for (let j = i + 1; j < kids.length; j++) {
        const b = kids[j].getBoundingClientRect();
        const ox = Math.min(Math.max(a.right, textRectA.right), b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 2) {
          issues.push({
            kind: "sibling-overlap",
            sel: row.className,
            a: (kids[i].innerText || "").trim().slice(0, 35),
            b: (kids[j].innerText || "").trim().slice(0, 35),
            px: Math.round(ox),
          });
        }
      }
    }
  }

  // 3. Check <pre> horizontal scrollbar on desktop (>= 900px)
  if (window.innerWidth >= 900) {
    for (const pre of document.querySelectorAll(".prose pre")) {
      if (!isVisible(pre)) continue;
      if (pre.scrollWidth > pre.clientWidth + 2) {
        issues.push({
          kind: "pre-hscroll-desktop",
          text: (pre.innerText || "").trim().split("\\n")[0].slice(0, 50),
          delta: Math.round(pre.scrollWidth - pre.clientWidth),
        });
      }
    }
  }

  // 4. Check overlapping or clipped <text> elements inside inline SVGs (ECharts & inline charts)
  for (const svg of document.querySelectorAll("svg")) {
    if (!isVisible(svg)) continue;
    const sr = svg.getBoundingClientRect();
    if (sr.width < 120 || sr.height < 60) continue;
    const texts = Array.from(svg.querySelectorAll("text")).filter((t) => {
      if (!isVisible(t)) return false;
      const txt = (t.textContent || "").trim();
      return txt.length > 0;
    });
    const rects = texts.map((t) => ({ el: t, txt: (t.textContent || "").trim(), r: t.getBoundingClientRect() }));
    for (let i = 0; i < rects.length; i++) {
      const a = rects[i];
      if (a.r.left < sr.left - 3 || a.r.right > sr.right + 3 || a.r.top < sr.top - 3 || a.r.bottom > sr.bottom + 3) {
        issues.push({
          kind: "svg-text-clip",
          text: a.txt.slice(0, 40),
          svgW: Math.round(sr.width),
        });
      }
      for (let j = i + 1; j < rects.length; j++) {
        const b = rects[j];
        const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (ox > 3 && oy > 3) {
          issues.push({
            kind: "svg-text-overlap",
            a: a.txt.slice(0, 35),
            b: b.txt.slice(0, 35),
            ox: Math.round(ox),
            oy: Math.round(oy),
          });
        }
      }
    }
  }

  return JSON.stringify({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    brokenImgs: Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
    echartsSvgs: document.querySelectorAll("[data-echarts] svg").length,
    authorCardHeight: Math.round(document.querySelector(".author-card")?.getBoundingClientRect().height ?? 0),
    bodyText: document.body.innerText,
    issues,
  });
})()`;

const slugify = (r) => r.replace(/^\/|\/$/g, "").replace(/[^a-z0-9]+/gi, "-") || "home";
let failed = false;

try {
  for (const route of routes) {
    const slug = slugify(route);
    for (const vp of [
      { tag: "desktop", w: 1440, h: 960, mobile: false },
      { tag: "mobile", w: 390, h: 844, mobile: true },
    ]) {
      consoleErrors.length = 0;
      pageErrors.length = 0;

      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      await send("Page.navigate", { url: `http://127.0.0.1:${port}${route}` });
      await new Promise((r) => setTimeout(r, 1100));

      const evalRes = await send("Runtime.evaluate", {
        expression: auditScript,
        returnByValue: true,
      });
      const info = JSON.parse(evalRes.result.value);
      const overflow = info.scrollWidth > info.innerWidth + 1;
      const emCount = (info.bodyText.match(/\u2014/g) || []).length;
      const enCount = (info.bodyText.match(/\u2013/g) || []).length;
      const midCount = (info.bodyText.match(/\u00b7/g) || []).length;

      const positions = [
        ["top", 0],
        ["mid", Math.max(0, Math.round(info.scrollHeight * 0.42))],
        ["bottom", Math.max(0, info.scrollHeight - vp.h)],
      ];
      for (const [posName, y] of positions) {
        await send("Runtime.evaluate", {
          expression: `window.scrollTo({ top: ${y}, behavior: "instant" })`,
        });
        await new Promise((r) => setTimeout(r, 220));
        const shot = await send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(path.join(outDir, `${slug}-${vp.tag}-${posName}.png`), Buffer.from(shot.data, "base64"));
      }

      const hardFail =
        overflow ||
        info.brokenImgs.length > 0 ||
        pageErrors.length > 0 ||
        consoleErrors.length > 0 ||
        (strictAudit && info.issues.length > 0);
      if (hardFail) failed = true;

      console.log(
        `${hardFail ? "FAIL" : info.issues.length ? "WARN" : "OK"} ${route} [${vp.tag} ${vp.w}px] h=${info.scrollHeight} overflow=${overflow} brokenImgs=${info.brokenImgs.length} echarts=${info.echartsSvgs} authorH=${info.authorCardHeight} dashes=${emCount}/${enCount}/${midCount} issues=${info.issues.length} errs=${pageErrors.length + consoleErrors.length}`,
      );
      for (const iss of info.issues) {
        console.log("  ISSUE:", JSON.stringify(iss));
      }
      if (pageErrors.length) console.error("  pageErrors:", pageErrors);
      if (consoleErrors.length) console.error("  consoleErrors:", consoleErrors);
    }
  }
} finally {
  ws.close();
  chrome.kill();
  server.close();
  setTimeout(() => {
    try {
      fs.rmSync(profileDir, { recursive: true, force: true });
    } catch {}
    process.exit(failed ? 1 : 0);
  }, 250);
}
