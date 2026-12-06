import type { APIRoute } from "astro";

// Search engines and AI crawlers are all welcome; llms.txt is the index written for the latter
export const GET: APIRoute = ({ site }) => {
	const body = [
		"User-agent: *",
		"Allow: /",
		"",
		`Sitemap: ${new URL("sitemap-index.xml", site).href}`,
		"",
	].join("\n");
	return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
