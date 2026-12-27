import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { allSeries } from "../data/series";
import { organization, profile, projects } from "../data/site";

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = new URL(import.meta.env.BASE_URL, site ?? "https://fcoelhomrc.github.io").toString();
  const urlFor = (path: string) => new URL(path.replace(/^\//, ""), baseUrl).toString();

  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
  );
  const postsBySlug = new Map(posts.map((post) => [post.id, post]));
  const inSeries = new Set<string>();

  const lines: string[] = [
    `# ${profile.name}`,
    "",
    `> ${profile.role} at ${organization.name} (${organization.url}). ${profile.summary}`,
    "",
    `- Location: ${profile.location}`,
    `- Education: ${profile.alumniOf}`,
    `- Focus areas: ${profile.knowsAbout.join(", ")}`,
    `- Website: ${baseUrl}`,
    `- Full article corpus: ${urlFor("llms-full.txt")}`,
    `- RSS feed: ${urlFor("rss.xml")}`,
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
      const repoSuffix = project.repository ? ` (${project.repository})` : "";
      return `- **${project.name}** [${project.status}]: ${project.description}${repoSuffix}`;
    }),
    "",
    "## Writing",
    "",
    `Index: ${urlFor("blog/")}`,
    "",
  ];

  for (const series of allSeries) {
    const matched = series.parts
      .map((part) => postsBySlug.get(part.slug))
      .filter((post): post is NonNullable<typeof post> => Boolean(post));
    if (!matched.length) continue;

    lines.push(`### ${series.title}`, "");
    for (const post of matched) {
      inSeries.add(post.id);
      lines.push(`- [${post.data.title}](${urlFor(`blog/${post.id}/`)}): ${post.data.description}`);
    }
    lines.push("");
  }

  const standalone = posts.filter((post) => !inSeries.has(post.id));
  if (standalone.length) {
    lines.push("### Standalone", "");
    for (const post of standalone) {
      lines.push(`- [${post.data.title}](${urlFor(`blog/${post.id}/`)}): ${post.data.description}`);
    }
    lines.push("");
  }

  return new Response(`${lines.join("\n").trimEnd()}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
