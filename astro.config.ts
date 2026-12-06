import fs from "node:fs";
import cloudflare from "@astrojs/cloudflare";
import { satteri, satteriHeadingIdsPlugin } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwind from "@tailwindcss/vite";
import { defineConfig, envField, fontProviders } from "astro/config";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import {
	hastAutolinkHeadings,
	hastExternalLinks,
	hastUnwrapImages,
	mdastReadingTime,
} from "./src/plugins/satteri";
import { expressiveCodeOptions, siteConfig } from "./src/site.config";
import { contentLastModified } from "./src/utils/content-dates";

// <lastmod> for the sitemap, by page path
const lastModified = contentLastModified();
lastModified.set("/about/", new Date(siteConfig.profileUpdated).toISOString());

// https://astro.build/config
export default defineConfig({
	site: siteConfig.url,
	image: {
		// img.youtube.com: video thumbnails in posts get sized and lazy-loaded at build time
		domains: ["webmention.io", "img.youtube.com"],
		// Responsive srcset for every image, including Markdown ones
		layout: "constrained",
		responsiveStyles: true,
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: "Geist",
			cssVariable: "--font-geist",
			fallbacks: ["ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
			options: {
				variants: [
					{ src: ["./src/assets/fonts/Geist-Regular.woff2"], weight: 400, style: "normal" },
					{ src: ["./src/assets/fonts/Geist-Medium.woff2"], weight: 500, style: "normal" },
					{ src: ["./src/assets/fonts/Geist-SemiBold.woff2"], weight: 600, style: "normal" },
					{ src: ["./src/assets/fonts/Geist-Bold.woff2"], weight: 700, style: "normal" },
				],
			},
		},
		{
			provider: fontProviders.local(),
			name: "Geist Mono",
			cssVariable: "--font-geist-mono",
			fallbacks: ["ui-monospace", "SFMono-Regular", "SF Mono", "Menlo", "Consolas", "monospace"],
			options: {
				variants: [
					{ src: ["./src/assets/fonts/GeistMono-Regular.woff2"], weight: 400, style: "normal" },
					{ src: ["./src/assets/fonts/GeistMono-Medium.woff2"], weight: 500, style: "normal" },
				],
			},
		},
	],
	integrations: [
		svelte(),
		expressiveCode(expressiveCodeOptions),
		icon({
			// Only bundle the icons /uses renders; the full set adds ~7MB to the worker
			include: {
				"simple-icons": [
					"anthropic",
					"apple",
					"applemusic",
					"astro",
					"beats",
					"figma",
					"github",
					"googlecalendar",
					"logitech",
					"obsidian",
					"openai",
					"substack",
					"svelte",
					"tailwindcss",
					"vercel",
					"warp",
				],
			},
		}),
		sitemap({
			// Individual tag pages are listings, not content; the tag index stays
			filter: (page) => !/^\/tags\/[^/]+\//.test(new URL(page).pathname),
			serialize(item) {
				const lastmod = lastModified.get(new URL(item.url).pathname);
				if (lastmod) item.lastmod = lastmod;
				return item;
			},
		}),
		mdx(),
		// robots.txt and manifest.webmanifest: src/pages/robots.txt.ts and public/
	],
	markdown: {
		processor: satteri({
			mdastPlugins: [mdastReadingTime],
			// Heading ids first so the autolink plugin can read them
			hastPlugins: [
				satteriHeadingIdsPlugin(),
				hastAutolinkHeadings,
				hastExternalLinks,
				hastUnwrapImages,
			],
		}),
	},
	// No sessions are used; avoids provisioning a SESSION KV namespace
	session: false,
	// https://docs.astro.build/en/guides/prefetch/
	prefetch: true,
	experimental: {
		// Frontmatter autocompletion and validation in the Astro VS Code extension
		contentIntellisense: true,
	},
	vite: {
		optimizeDeps: {
			exclude: ["@resvg/resvg-js"],
		},
		ssr: {
			// Externalize native Node.js modules that are only used in prerendered routes
			external: ["@resvg/resvg-js"],
		},
		plugins: [tailwind(), rawFonts([".ttf", ".woff"]), rawImages([".png"])],
	},
	env: {
		schema: {
			WEBMENTION_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
			WEBMENTION_URL: envField.string({ context: "client", access: "public", optional: true }),
			WEBMENTION_PINGBACK: envField.string({ context: "client", access: "public", optional: true }),
			GOOGLE_AI_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
		},
	},
	// Static by default; on-demand routes opt out with `export const prerender = false`
	adapter: cloudflare({
		imageService: "compile", // Uses sharp at build time for images
		// OG image routes use @resvg/resvg-js (native addon) and node:fs, which need Node to prerender
		prerenderEnvironment: "node",
	}),
});

function rawFonts(ext: string[]) {
	return {
		name: "vite-plugin-raw-fonts",
		// @ts-expect-error:next-line
		transform(_, id) {
			if (ext.some((e) => id.endsWith(e))) {
				const buffer = fs.readFileSync(id);
				return {
					code: `export default ${JSON.stringify(buffer)}`,
					map: null,
				};
			}
		},
	};
}

function rawImages(ext: string[]) {
	return {
		name: "vite-plugin-raw-images",
		// @ts-expect-error:next-line
		transform(_, id) {
			if (ext.some((e) => id.endsWith(e)) && id.includes("og-headshot")) {
				const buffer = fs.readFileSync(id);
				const base64 = buffer.toString("base64");
				const mimeType = id.endsWith(".png") ? "image/png" : "image/jpeg";
				return {
					code: `export default "data:${mimeType};base64,${base64}"`,
					map: null,
				};
			}
		},
	};
}
