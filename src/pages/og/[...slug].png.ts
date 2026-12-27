import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import sharp from "sharp";
import { findSeriesForSlug } from "../../data/series";
import { mutualMachinesMarkRects, organization, profile } from "../../data/site";

interface OgProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] =
          last.length > maxChars - 1 ? `${last.slice(0, maxChars - 1).trimEnd()}…` : `${last}…`;
        return lines;
      }
      current = word;
    } else {
      lines.push(`${word.slice(0, maxChars - 1)}…`);
      if (lines.length === maxLines) return lines;
      current = "";
    }
  }

  if (current) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function renderOgSvg({ eyebrow, title, subtitle }: OgProps): string {
  const titleFontSize = title.length > 52 ? 44 : 54;
  const titleMaxChars = title.length > 52 ? 33 : 27;
  const titleLineHeight = Math.round(titleFontSize * 1.24);
  const titleLines = wrapLines(title, titleMaxChars, 3);

  const subtitleLines = wrapLines(subtitle, 78, 2);
  const titleStartY = 212;
  const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 22;

  const markRects = mutualMachinesMarkRects
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`)
    .join("");

  const titleSvg = titleLines
    .map(
      (line, index) =>
        `<text x="104" y="${titleStartY + index * titleLineHeight}" fill="#e0def4" font-family="DejaVu Sans, Inter, sans-serif" font-size="${titleFontSize}" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join("\n  ");

  const subtitleSvg = subtitleLines
    .map(
      (line, index) =>
        `<text x="104" y="${subtitleStartY + index * 34}" fill="#908caa" font-family="DejaVu Sans, Inter, sans-serif" font-size="22" font-weight="400">${escapeXml(line)}</text>`,
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#191724"/>
  <rect x="48" y="48" width="1104" height="534" rx="24" fill="#1f1d2e" stroke="#3a374c" stroke-width="2"/>
  <circle cx="112" cy="116" r="6" fill="#ebbcba"/>
  <text x="132" y="124" fill="#ebbcba" font-family="DejaVu Sans, Inter, sans-serif" font-size="20" font-weight="600" letter-spacing="1.4">${escapeXml(eyebrow.toUpperCase())}</text>
  <g transform="translate(1030, 96) scale(0.098)" fill="#ebbcba">${markRects}</g>
  ${titleSvg}
  ${subtitleSvg}
  <line x1="104" y1="478" x2="1096" y2="478" stroke="#3a374c" stroke-width="1.5"/>
  <text x="104" y="532" font-family="DejaVu Sans, Inter, sans-serif" font-size="21">
    <tspan fill="#e0def4" font-weight="600">${escapeXml(profile.name)}</tspan>
    <tspan fill="#6e6a86">  ·  </tspan>
    <tspan fill="#908caa" font-weight="400">${escapeXml(`${profile.role} at ${organization.name}`)}</tspan>
  </text>
  <text x="1096" y="532" text-anchor="end" fill="#9ccfd8" font-family="DejaVu Sans, Inter, sans-serif" font-size="21" font-weight="500">fcoelhomrc.github.io</text>
</svg>`;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getCollection("blog", ({ data }) => import.meta.env.DEV || !data.draft);

  return [
    {
      params: { slug: "home" },
      props: {
        eyebrow: `${profile.role}, ${organization.name}`,
        title: profile.name,
        subtitle: profile.summary,
      },
    },
    {
      params: { slug: "blog" },
      props: {
        eyebrow: `Writing · ${profile.name}`,
        title: "Engineering notes on AI evaluation, local LLMs, and systems",
        subtitle: "Notes on engineering, systems, design, and the tools I use.",
      },
    },
    ...posts.map((post) => {
      const series = findSeriesForSlug(post.id);
      return {
        params: { slug: `blog/${post.id}` },
        props: {
          eyebrow: series ? series.title : `Writing · ${profile.name}`,
          title: post.data.title,
          subtitle: post.data.description,
        },
      };
    }),
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const svg = renderOgSvg(props as OgProps);
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
