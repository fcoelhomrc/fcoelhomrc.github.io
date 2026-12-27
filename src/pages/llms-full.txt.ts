import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { findSeriesForSlug } from "../data/series";
import { organization, profile, projects } from "../data/site";

function stripCustomJsxTags(text: string): string {
  let result = "";
  let i = 0;

  while (i < text.length) {
    if (text[i] === "<" && i + 1 < text.length && /[A-Z]/.test(text[i + 1])) {
      let j = i + 2;
      while (j < text.length && /[A-Za-z0-9._-]/.test(text[j])) j++;

      if (j < text.length && /[\s/>]/.test(text[j])) {
        let braceDepth = 0;
        let quote: string | null = null;
        let k = j;
        let closed = false;

        while (k < text.length) {
          const ch = text[k];
          if (quote) {
            if (ch === "\\" && k + 1 < text.length) {
              k += 2;
              continue;
            }
            if (ch === quote) quote = null;
          } else if (ch === '"' || ch === "'" || ch === "`") {
            quote = ch;
          } else if (ch === "{") {
            braceDepth++;
          } else if (ch === "}") {
            braceDepth = Math.max(0, braceDepth - 1);
          } else if (braceDepth === 0 && ch === "/" && text[k + 1] === ">") {
            k += 2;
            closed = true;
            break;
          }
          k++;
        }

        if (closed) {
          i = k;
          continue;
        }
      }
    }

    result += text[i];
    i++;
  }

  return result;
}

function cleanMdxBody(raw: string): string {
  const codeBlocks: string[] = [];
  let text = raw.replace(/```[\s\S]*?```/g, (block) => {
    const token = `__CODE_BLOCK_${codeBlocks.length}__`;
    codeBlocks.push(block);
    return token;
  });

  text = text.replace(/^import\s+.*$/gm, "");
  text = text.replace(/^export\s+(?:const|let|var)\s+[\s\S]*?^(?:\]|\});?\s*$/gm, "");
  text = text.replace(/^export\s+.*$/gm, "");
  text = stripCustomJsxTags(text);

  text = text.replace(/__CODE_BLOCK_(\d+)__/g, (_, idx) => codeBlocks[Number(idx)]);
  return text.replace(/\n{3,}/g, "\n\n").trim();
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = new URL(import.meta.env.BASE_URL, site ?? "https://fcoelhomrc.github.io").toString();
  const urlFor = (path: string) => new URL(path.replace(/^\//, ""), baseUrl).toString();

  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
  );

  const sections: string[] = [
    `# ${profile.name} (Complete Site Reference)`,
    "",
    `> ${profile.role} at ${organization.name} (${organization.url}). ${profile.summary}`,
    "",
    `- Location: ${profile.location}`,
    `- Education: ${profile.alumniOf}`,
    `- Focus areas: ${profile.knowsAbout.join(", ")}`,
    `- Website: ${baseUrl}`,
    `- Summary index: ${urlFor("llms.txt")}`,
    `- GitHub: ${profile.github}`,
    `- LinkedIn: ${profile.linkedin}`,
    "",
    `## ${organization.name}`,
    "",
    organization.description,
    "",
    `- Website: ${organization.url}`,
    `- For AI labs (contact): ${organization.contactUrl}`,
    `- Data partnerships: ${organization.dataPartnersUrl}`,
    "",
    "## Selected Projects",
    "",
    ...projects.map((project) => {
      const repoSuffix = project.repository ? ` | Repo: ${project.repository}` : "";
      return `- **${project.name}** (${project.status}): ${project.description} Tags: ${project.tags.join(", ")}.${repoSuffix}`;
    }),
    "",
    "## Published Articles",
    "",
  ];

  for (const post of posts) {
    const series = findSeriesForSlug(post.id);
    const meta = [
      `URL: ${urlFor(`blog/${post.id}/`)}`,
      `Published: ${formatDate(post.data.published)}`,
    ];
    if (post.data.updated && post.data.updated.valueOf() !== post.data.published.valueOf()) {
      meta.push(`Updated: ${formatDate(post.data.updated)}`);
    }
    if (series) {
      meta.push(`Series: ${series.title}`);
    }
    if (post.data.tags.length) {
      meta.push(`Tags: ${post.data.tags.join(", ")}`);
    }

    sections.push(
      `---`,
      "",
      `### ${post.data.title}`,
      "",
      meta.join(" | "),
      "",
      `> ${post.data.description}`,
      "",
      cleanMdxBody(post.body ?? ""),
      "",
    );
  }

  return new Response(`${sections.join("\n").trimEnd()}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
