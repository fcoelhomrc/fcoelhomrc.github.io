import fs from "node:fs/promises";
import path from "node:path";

const TARGET_ORIGIN = (process.env.TARGET_ORIGIN || "https://fcoutinho.com").replace(/\/$/, "");
const OUT_DIR = path.resolve(process.env.OUT_DIR || "dist-redirects");
const BLOG_DIR = path.resolve("src/content/blog");

const LEGACY_REDIRECTS = {
  "/blog/k3s-media-server/": "/blog/k3s-on-nixos-single-node/",
  "/blog/personal-assistant-on-kubernetes/": "/blog/sharing-one-gpu-with-vllm-sleep/",
  "/blog/rag-eval-test-set/": "/blog/rag-chunks-and-test-cases/",
  "/blog/rag-eval-retrieval/": "/blog/rag-retrieval-metrics-explained/",
  "/blog/rag-eval-judge/": "/blog/rag-testing-an-llm-judge/",
};

async function publishedBlogSlugs() {
  const entries = await fs.readdir(BLOG_DIR, { withFileTypes: true });
  const slugs = [];
  for (const entry of entries) {
    if (!entry.isFile() || !/\.(md|mdx)$/.test(entry.name)) continue;
    const raw = await fs.readFile(path.join(BLOG_DIR, entry.name), "utf8");
    const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
    if (/^draft:\s*true\s*$/m.test(fm)) continue;
    slugs.push(entry.name.replace(/\.(md|mdx)$/, ""));
  }
  return slugs.sort();
}

function renderStub(targetPath) {
  const targetUrl = `${TARGET_ORIGIN}${targetPath}`;
  const safeJson = JSON.stringify(targetUrl);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Moved to ${targetUrl}</title>
    <link rel="canonical" href="${targetUrl}" />
    <meta http-equiv="refresh" content="0; url=${targetUrl}" />
    <script>window.location.replace(${safeJson});</script>
  </head>
  <body>
    <p>This page moved to <a href="${targetUrl}">${targetUrl}</a>.</p>
  </body>
</html>
`;
}

await fs.rm(OUT_DIR, { recursive: true, force: true });
await fs.mkdir(OUT_DIR, { recursive: true });

const routes = new Map([
  ["/", "/"],
  ["/blog/", "/blog/"],
  ...Object.entries(LEGACY_REDIRECTS),
  ...(await publishedBlogSlugs()).map((slug) => [`/blog/${slug}/`, `/blog/${slug}/`]),
]);

for (const [sourcePath, targetPath] of routes) {
  const filePath =
    sourcePath === "/"
      ? path.join(OUT_DIR, "index.html")
      : path.join(OUT_DIR, sourcePath.replace(/^\/|\/$/g, ""), "index.html");
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, renderStub(targetPath), "utf8");
}

await fs.writeFile(path.join(OUT_DIR, "404.html"), renderStub("/"), "utf8");
for (const asset of ["favicon.svg", "favicon.png"]) {
  const src = path.resolve("public", asset);
  try {
    await fs.copyFile(src, path.join(OUT_DIR, asset));
  } catch {}
}

console.log(`Generated ${routes.size + 1} redirect stubs in ${OUT_DIR}`);
