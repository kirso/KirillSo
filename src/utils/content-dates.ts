import fs from "node:fs";
import path from "node:path";

/**
 * Last-modified dates by page path, read from Markdown frontmatter (`updatedDate`, else
 * `publishDate`) so the sitemap can carry <lastmod>. Runs in astro.config.ts, before
 * content collections exist, so it reads the files directly. Drafts are skipped.
 */
export function contentLastModified(root = "src/content"): Map<string, string> {
	const dates = new Map<string, string>();
	const latest = (key: string, iso: string) => {
		const current = dates.get(key);
		if (!current || iso > current) dates.set(key, iso);
	};

	const readDate = (file: string): string | undefined => {
		const frontmatter = fs.readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
		if (!frontmatter || /^draft:\s*true\s*$/m.test(frontmatter)) return undefined;
		const field = (key: string) =>
			frontmatter.match(new RegExp(`^${key}:\\s*["']?([^"'\\r\\n]+)`, "m"))?.[1]?.trim();
		const value = field("updatedDate") ?? field("publishDate");
		const date = value ? new Date(value) : undefined;
		return date && !Number.isNaN(date.getTime()) ? date.toISOString() : undefined;
	};

	const add = (pagePath: string, section: string, file: string) => {
		const iso = readDate(file);
		if (!iso) return;
		dates.set(pagePath, iso);
		latest(section, iso);
		latest("/", iso);
	};

	const postDir = path.join(root, "post");
	for (const entry of fs.readdirSync(postDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		for (const ext of ["md", "mdx"]) {
			const file = path.join(postDir, entry.name, `index.${ext}`);
			if (fs.existsSync(file)) add(`/posts/${entry.name}/`, "/posts/", file);
		}
	}

	const noteDir = path.join(root, "note");
	for (const name of fs.readdirSync(noteDir)) {
		if (!/\.mdx?$/.test(name)) continue;
		add(`/notes/${name.replace(/\.mdx?$/, "")}/`, "/notes/", path.join(noteDir, name));
	}

	return dates;
}
