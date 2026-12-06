import type { CollectionEntry } from "astro:content";
import { siteConfig } from "@/site.config";

/**
 * The Markdown version of a post or note (served at its URL with a .md extension), for AI
 * tools and readers that prefer plain text: title, summary, dates, canonical link, then the
 * source Markdown.
 */
export function markdownPage(
	entry: CollectionEntry<"post"> | CollectionEntry<"note">,
	htmlPath: string,
): Response {
	const { title, description, publishDate } = entry.data;
	const updatedDate = "updatedDate" in entry.data ? entry.data.updatedDate : undefined;
	const lines = [
		`# ${title}`,
		"",
		...(description ? [`> ${description}`, ""] : []),
		`By ${siteConfig.author}. Published ${publishDate.toISOString().slice(0, 10)}${updatedDate ? `, updated ${updatedDate.toISOString().slice(0, 10)}` : ""}.`,
		`Original: ${new URL(htmlPath, siteConfig.url).href}`,
		"",
		(entry.body ?? "").trim(),
		"",
	];
	return new Response(lines.join("\n"), {
		headers: { "Content-Type": "text/markdown; charset=utf-8" },
	});
}
