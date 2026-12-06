import { type CollectionEntry, render } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";

let container: AstroContainer | undefined;

/**
 * Full HTML of a post or note for RSS `content`, rendered through Astro so images and code
 * blocks match the site. Feed readers can't resolve root-relative URLs or run page scripts,
 * so URLs are made absolute and scripts, styles and responsive-image attributes are dropped.
 */
export async function renderFeedContent(
	entry: CollectionEntry<"post"> | CollectionEntry<"note">,
	site: URL,
): Promise<string> {
	container ??= await AstroContainer.create();
	const { Content } = await render(entry);
	const html = await container.renderToString(Content);
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, "")
		.replace(/<style[\s\S]*?<\/style>/gi, "")
		.replace(/\s(?:srcset|sizes|style)="[^"]*"/gi, "")
		.replace(/\s(src|href)="\/(?!\/)/gi, (_, attr: string) => ` ${attr}="${site.origin}/`);
}
