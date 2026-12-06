/// <reference types="bun" />
// Renders public/icon.svg to the PNG sizes iOS and the web manifest need.
// Run with `bun run generate:icons` after changing the icon, and commit the PNGs.
import sharp from "sharp";

const root = Bun.argv[2] ?? ".";
const svg = await Bun.file(`${root}/public/icon.svg`).arrayBuffer();
for (const [name, size] of [
	["apple-touch-icon.png", 180],
	["icon-192.png", 192],
	["icon-512.png", 512],
] as const) {
	await sharp(Buffer.from(svg), { density: 72 * (size / 64) * 2 })
		.resize(size, size)
		// Opaque paper background: iOS renders transparent touch icons on black
		.flatten({ background: "#f2f2f2" })
		.png({ compressionLevel: 9 })
		.toFile(`${root}/public/icons/${name}`);
	console.log("wrote", name, size);
}
