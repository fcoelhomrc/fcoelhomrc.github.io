import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const EXPECTED_ORG_ID = "https://mutualmachines.ai/#org";
const INDEXNOW_KEY_FILE = "f8c4a2e9b1d7403695e2c8a1b4f7d309.txt";

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function getAttr(tag, name) {
  const re = new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`, "i");
  const match = tag.match(re);
  return match ? (match[1] ?? match[2] ?? "") : null;
}

function extractMetaTags(html) {
  return html.match(/<meta\b[^>]*>/gi) ?? [];
}

function findMeta(metaTags, attrName, attrValue) {
  for (const tag of metaTags) {
    const val = getAttr(tag, attrName);
    if (val && val.toLowerCase() === attrValue.toLowerCase()) {
      return getAttr(tag, "content");
    }
  }
  return null;
}

function extractCanonical(html) {
  const links = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of links) {
    const rel = getAttr(tag, "rel");
    if (rel && rel.toLowerCase() === "canonical") {
      return getAttr(tag, "href");
    }
  }
  return null;
}

function extractJsonLdBlocks(html) {
  const blocks = [];
  const re = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html)) !== null) {
    blocks.push(match[1].trim());
  }
  return blocks;
}

function isRedirectStub(html) {
  return /<meta\b[^>]*http-equiv=["']refresh["'][^>]*>/i.test(html);
}

function isGoogleVerificationFile(rel) {
  return /^google[a-f0-9]{16}\.html$/.test(rel);
}

function resolveDistTarget(pathname) {
  const decoded = decodeURIComponent(pathname).replace(/^\/+/, "");
  const direct = path.join(distDir, decoded);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) {
    return direct;
  }
  const asIndex = path.join(distDir, decoded, "index.html");
  if (fs.existsSync(asIndex) && fs.statSync(asIndex).isFile()) {
    return asIndex;
  }
  return null;
}

const errors = [];
function fail(message) {
  errors.push(message);
}

if (!fs.existsSync(distDir)) {
  console.error("dist/ does not exist. Run `npm run build` first.");
  process.exit(1);
}

const requiredFiles = [
  "llms.txt",
  "llms-full.txt",
  "robots.txt",
  "rss.xml",
  "sitemap-0.xml",
  INDEXNOW_KEY_FILE,
];

for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing required artifact: dist/${rel}`);
    continue;
  }
  const content = fs.readFileSync(full, "utf8").trim();
  if (!content) {
    fail(`Required artifact is empty: dist/${rel}`);
  }
  if (rel === "sitemap-0.xml" && !content.includes("<lastmod>")) {
    fail("dist/sitemap-0.xml is missing <lastmod> entries");
  }
}

const allHtmlFiles = walkFiles(distDir)
  .filter((file) => file.endsWith(".html"))
  .sort();

let realPageCount = 0;
let blogPostCount = 0;
let redirectStubCount = 0;
let internalLinksChecked = 0;

for (const file of allHtmlFiles) {
  const rel = path.relative(distDir, file);
  const html = fs.readFileSync(file, "utf8");

  if (/mailto:/i.test(html)) {
    fail(`${rel}: contains forbidden "mailto:" reference`);
  }
  if (/felipe-coutinho-cv\.pdf/i.test(html)) {
    fail(`${rel}: contains forbidden "felipe-coutinho-cv.pdf" reference`);
  }

  if (isGoogleVerificationFile(rel)) {
    const expected = `google-site-verification: ${rel}`;
    if (html.trim() !== expected) {
      fail(`${rel}: expected verification content "${expected}"`);
    }
    continue;
  }

  if (isRedirectStub(html)) {
    redirectStubCount++;
    continue;
  }

  const metaTags = extractMetaTags(html);

  if (rel === "404.html") {
    const robots = findMeta(metaTags, "name", "robots");
    if (!robots || !robots.toLowerCase().includes("noindex")) {
      fail("404.html: missing <meta name=\"robots\" content=\"noindex\">");
    }
  } else {
    realPageCount++;

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    if (!titleMatch || !titleMatch[1].trim()) {
      fail(`${rel}: missing or empty <title>`);
    }

    const description = findMeta(metaTags, "name", "description");
    if (!description || !description.trim()) {
      fail(`${rel}: missing or empty <meta name="description">`);
    }

    const canonical = extractCanonical(html);
    if (!canonical || !canonical.trim()) {
      fail(`${rel}: missing <link rel="canonical">`);
    }

    const twitterCard = findMeta(metaTags, "name", "twitter:card");
    if (twitterCard !== "summary_large_image") {
      fail(`${rel}: expected twitter:card="summary_large_image", got "${twitterCard ?? "missing"}"`);
    }

    const ogImage = findMeta(metaTags, "property", "og:image");
    if (!ogImage) {
      fail(`${rel}: missing og:image`);
    } else {
      try {
        const parsed = new URL(ogImage);
        const resolved = resolveDistTarget(parsed.pathname);
        if (!resolved) {
          fail(`${rel}: og:image target does not exist in dist/: ${ogImage}`);
        } else if (fs.statSync(resolved).size === 0) {
          fail(`${rel}: og:image target is empty: ${ogImage}`);
        }
      } catch {
        fail(`${rel}: og:image is not a valid URL: ${ogImage}`);
      }
    }

    const ldBlocks = extractJsonLdBlocks(html);
    if (!ldBlocks.length) {
      fail(`${rel}: missing JSON-LD script`);
    } else {
      let graph = [];
      for (const rawBlock of ldBlocks) {
        try {
          const parsed = JSON.parse(rawBlock);
          if (Array.isArray(parsed["@graph"])) {
            graph.push(...parsed["@graph"]);
          }
        } catch (err) {
          fail(`${rel}: invalid JSON-LD (${err.message})`);
        }
      }

      const person = graph.find((node) => node?.["@type"] === "Person");
      if (!person) {
        fail(`${rel}: JSON-LD @graph missing Person node`);
      } else if (person.worksFor?.["@id"] !== EXPECTED_ORG_ID) {
        fail(
          `${rel}: Person.worksFor["@id"] expected "${EXPECTED_ORG_ID}", got "${person.worksFor?.["@id"] ?? "missing"}"`,
        );
      }

      const isBlogPost = /^blog\/[^/]+\/index\.html$/.test(rel);
      if (isBlogPost) {
        blogPostCount++;
        const ogType = findMeta(metaTags, "property", "og:type");
        if (ogType !== "article") {
          fail(`${rel}: expected og:type="article", got "${ogType ?? "missing"}"`);
        }
        if (!graph.some((node) => node?.["@type"] === "BlogPosting")) {
          fail(`${rel}: JSON-LD @graph missing BlogPosting node`);
        }
        if (!graph.some((node) => node?.["@type"] === "BreadcrumbList")) {
          fail(`${rel}: JSON-LD @graph missing BreadcrumbList node`);
        }
      }
    }
  }

  const anchors = html.match(/<a\b[^>]*>/gi) ?? [];
  for (const anchor of anchors) {
    const href = getAttr(anchor, "href");
    if (!href || !href.startsWith("/") || href.startsWith("//")) continue;
    const cleanPath = href.split("#")[0].split("?")[0];
    if (!cleanPath) continue;
    internalLinksChecked++;
    if (!resolveDistTarget(cleanPath)) {
      fail(`${rel}: broken internal link "${href}"`);
    }
  }
}

if (realPageCount === 0) {
  fail("No real HTML pages found in dist/");
}
if (blogPostCount === 0) {
  fail("No blog post pages found in dist/blog/");
}

if (errors.length > 0) {
  console.error(`SEO/GEO check failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `SEO/GEO check passed: ${realPageCount} pages (${blogPostCount} blog posts), ${redirectStubCount} redirect stubs, ${internalLinksChecked} internal links, ${requiredFiles.length} required artifacts.`,
);
