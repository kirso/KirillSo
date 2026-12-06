import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getAllPosts } from "@/data/post";
import { siteConfig } from "@/site.config";
import { renderFeedContent } from "@/utils/feed";

export const GET: APIRoute = async ({ site }) => {
	const siteUrl = site ?? new URL(siteConfig.url);
	// Newest first; getCollection's order isn't guaranteed
	const posts = (await getAllPosts()).sort(
		(a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime(),
	);

	return rss({
		title: `${siteConfig.title}: Blog`,
		description: siteConfig.description,
		site: siteUrl,
		items: await Promise.all(
			posts.map(async (post) => ({
				title: post.data.title,
				description: post.data.description,
				pubDate: post.data.publishDate,
				link: `posts/${post.id}/`,
				categories: post.data.tags,
				content: await renderFeedContent(post, siteUrl),
			})),
		),
	});
};
