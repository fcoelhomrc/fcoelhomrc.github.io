import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";

const site = process.env.SITE_URL || "https://fcoelhomrc.github.io";
const base = process.env.BASE_PATH || "/";

const legacyRedirects = {
  "/blog/k3s-media-server": "/blog/k3s-on-nixos-single-node/",
  "/blog/personal-assistant-on-kubernetes": "/blog/sharing-one-gpu-with-vllm-sleep/",
  "/blog/rag-eval-test-set": "/blog/rag-chunks-and-test-cases/",
  "/blog/rag-eval-retrieval": "/blog/rag-retrieval-metrics-explained/",
  "/blog/rag-eval-judge": "/blog/rag-testing-an-llm-judge/",
};

function loadBlogLastmodMap() {
  const blogDir = path.resolve("src/content/blog");
  const slugDates = new Map();
  let latestMs = 0;

  for (const entry of fs.readdirSync(blogDir, { withFileTypes: true })) {
    if (!entry.isFile() || !/\.(md|mdx)$/.test(entry.name)) continue;
    const raw = fs.readFileSync(path.join(blogDir, entry.name), "utf8");
    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
    if (!fmMatch) continue;
    const fm = fmMatch[1];
    if (/^draft:\s*true\s*$/m.test(fm)) continue;

    const updatedMatch = fm.match(/^updated:\s*(.+)$/m);
    const publishedMatch = fm.match(/^published:\s*(.+)$/m);
    const rawDate = (updatedMatch?.[1] ?? publishedMatch?.[1] ?? "").trim().replace(/^["']|["']$/g, "");
    if (!rawDate) continue;

    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.valueOf())) continue;

    const slug = entry.name.replace(/\.(md|mdx)$/, "");
    slugDates.set(slug, parsed.toISOString());
    if (parsed.valueOf() > latestMs) latestMs = parsed.valueOf();
  }

  return {
    slugDates,
    latestIso: latestMs ? new Date(latestMs).toISOString() : new Date().toISOString(),
  };
}

const { slugDates, latestIso } = loadBlogLastmodMap();
const normalizedBase = base.replace(/\/$/, "");
const excludedPaths = new Set([
  ...Object.keys(legacyRedirects).flatMap((p) => {
    const clean = `${normalizedBase}${p}`.replace(/\/$/, "");
    return [clean, `${clean}/`];
  }),
  `${normalizedBase}/404`,
  `${normalizedBase}/404/`,
  `${normalizedBase}/404.html`,
]);

export default defineConfig({
  site,
  base,
  output: "static",
  redirects: legacyRedirects,
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return !excludedPaths.has(pathname);
      },
      serialize: (item) => {
        const pathname = new URL(item.url).pathname;
        const stripped = normalizedBase && pathname.startsWith(normalizedBase)
          ? pathname.slice(normalizedBase.length)
          : pathname;
        const blogMatch = stripped.match(/^\/blog\/([^/]+)\/?$/);
        if (blogMatch && slugDates.has(blogMatch[1])) {
          return { ...item, lastmod: slugDates.get(blogMatch[1]) };
        }
        return { ...item, lastmod: latestIso };
      },
    }),
  ],
  markdown: {
    shikiConfig: { theme: "rose-pine-moon" },
  },
});
