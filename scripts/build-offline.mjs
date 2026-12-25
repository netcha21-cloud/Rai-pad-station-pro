// Builds the downloadable version of the app: index.html with the 9 loops embedded,
// so one file works without internet. Usage: node scripts/build-offline.mjs [output]
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path, encoding) => readFileSync(new URL(path, root), encoding);

const loops = {};
for (const file of readdirSync(new URL("loops/", root))) {
  const id = file.match(/^pad_(\d+)\.mp3$/)?.[1];
  if (id && Number(id) <= 9) loops[id] = read(`loops/${file}`, "base64");
}

const icon = `data:image/png;base64,${read("icons/icon-192.png", "base64")}`;
const html = read("index.html", "utf8")
  .replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g, "")
  .replace('href="icons/icon-192.png"', `href="${icon}"`)
  .replace("</head>", () => `<script>window.LOOP_DATA=${JSON.stringify(loops)}</script></head>`);

writeFileSync(process.argv[2] ?? new URL("RAI-PAD-STATION-PRO.html", root), html);
console.log(`Offline app built with ${Object.keys(loops).length} loops`);
