/**
 * Regenerates public/sitemap.xml from src/data/sitemapPaths.ts (via vite-node).
 * Run: npm run generate:sitemap
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  const server = await createServer({
    root,
    server: { middlewareMode: true },
    logLevel: "error",
  });
  try {
    const mod = await server.ssrLoadModule("/src/data/sitemapPaths.ts");
    const xml = mod.buildSitemapXml();
    const out = join(root, "public", "sitemap.xml");
    writeFileSync(out, xml, "utf8");
    console.log(`Wrote ${mod.getIndexablePaths().length} URLs → public/sitemap.xml`);
  } finally {
    await server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
