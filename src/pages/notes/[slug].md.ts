import { getCollection } from "astro:content";
import type { APIRoute, GetStaticPaths } from "astro";
import { markdownPage } from "@/utils/markdown-page";

export const getStaticPaths = (async () =>
	(await getCollection("note")).map((note) => ({
		params: { slug: note.id },
		props: { note },
	}))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => markdownPage(props.note, `notes/${props.note.id}/`);
