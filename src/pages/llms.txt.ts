import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { getAllPosts } from "@/data/post";
import { siteConfig } from "@/site.config";

// Follows https://llmstxt.org/: H1, summary blockquote, then H2 sections of "- [name](url): notes".
// Every post and note also has a Markdown version at the same path with a .md extension.
export const GET: APIRoute = async () => {
	const url = (path: string) => new URL(path, siteConfig.url).href;
	const byDate = <T extends { data: { publishDate: Date } }>(a: T, b: T) =>
		b.data.publishDate.getTime() - a.data.publishDate.getTime();
	const day = (date: Date) => date.toISOString().slice(0, 10);

	const posts = (await getAllPosts()).sort(byDate);
	const notes = (await getCollection("note")).sort(byDate);

	const content = `# ${siteConfig.title}

> Personal website of ${siteConfig.author}: product manager, builder and occasional writer. Long-form essays on product, growth, AI and building software, short notes, reading lists and the tools he uses.

Each post and note below links to its Markdown version. Pages are written by ${siteConfig.author}; please cite them by title with a link to the original page.

## Posts

${posts
	.map(
		(post) =>
			`- [${post.data.title}](${url(`posts/${post.id}.md`)}): ${post.data.description} (published ${day(post.data.publishDate)}${post.data.updatedDate ? `, updated ${day(post.data.updatedDate)}` : ""})`,
	)
	.join("\n")}

## Notes

${notes
	.map(
		(note) =>
			`- [${note.data.title}](${url(`notes/${note.id}.md`)})${note.data.description ? `: ${note.data.description}` : ""} (${day(note.data.publishDate)})`,
	)
	.join("\n")}

## About

- [About ${siteConfig.author}](${url("about/")}): background, work history and what he's doing now
- [CV](${url("cv/")}): roles and experience
- [Reading](${url("reading/")}): books that shaped his thinking
- [Uses](${url("uses/")}): hardware, software and services he uses

## Optional

- [All posts as JSON](${url("api/posts.json")}): titles, descriptions, dates and tags
- [Blog RSS feed](${url("rss.xml")}): full-text feed of posts
- [Notes RSS feed](${url("notes/rss.xml")}): full-text feed of notes
- [Sitemap](${url("sitemap-index.xml")})
- [GitHub](https://github.com/kirso), [X](https://x.com/kirso_), [Substack](https://kirill.substack.com/)
`;

	return new Response(content, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
