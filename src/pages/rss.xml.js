import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { profile } from "../data/site";

export async function GET(context) {
  const posts = (await getCollection("blog", ({ data }) => !data.draft))
    .sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());

  const selfUrl = new URL("rss.xml", context.site).toString();

  return rss({
    title: `${profile.name} blog`,
    description: profile.summary,
    site: context.site,
    xmlns: {
      atom: "http://www.w3.org/2005/Atom",
    },
    customData: `<language>en-us</language><atom:link href="${selfUrl}" rel="self" type="application/rss+xml" />`,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.published,
      link: `blog/${post.id}/`,
      categories: post.data.tags,
    })),
  });
}
