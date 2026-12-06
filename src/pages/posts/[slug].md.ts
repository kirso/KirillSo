import type { APIRoute, GetStaticPaths } from "astro";
import { getAllPosts } from "@/data/post";
import { markdownPage } from "@/utils/markdown-page";

export const getStaticPaths = (async () =>
	(await getAllPosts()).map((post) => ({
		params: { slug: post.id },
		props: { post },
	}))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => markdownPage(props.post, `posts/${props.post.id}/`);
