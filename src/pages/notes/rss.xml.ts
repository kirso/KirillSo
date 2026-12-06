import { getCollection } from "astro:content";
import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { siteConfig } from "@/site.config";
import { renderFeedContent } from "@/utils/feed";

export const GET: APIRoute = async ({ site }) => {
	const siteUrl = site ?? new URL(siteConfig.url);
	// Newest first; getCollection's order isn't guaranteed
	const notes = (await getCollection("note")).sort(
		(a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime(),
	);

	return rss({
		title: `${siteConfig.title}: Notes`,
		description: "Short notes by Kirill So.",
		site: siteUrl,
		items: await Promise.all(
			notes.map(async (note) => ({
				title: note.data.title,
				...(note.data.description && { description: note.data.description }),
				pubDate: note.data.publishDate,
				link: `notes/${note.id}/`,
				content: await renderFeedContent(note, siteUrl),
			})),
		),
	});
};
