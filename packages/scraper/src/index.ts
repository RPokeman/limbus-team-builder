// packages\scraper\src\index.ts
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createWikiClient, WIKI_ORIGIN, type WikiClient } from "./wiki.ts";
import { scrapeIdentityIndex } from "./scrape/identities.ts";
import { scrapeEgoIndex } from "./scrape/egos.ts";
import { parseIdentityPage } from "./parse/identities.ts";
import { parseEgoPage } from "./parse/egos.ts";
import { refreshGameIds } from "./gameIds.ts";

async function scrapeIdentityLevelCap(wiki: WikiClient): Promise<number> {
  const url = new URL("/api.php", WIKI_ORIGIN);
  url.search = new URLSearchParams({
    action: "expandtemplates",
    text: "{{MaxLevel}}",
    prop: "wikitext",
    format: "json",
  }).toString();
  const response: { expandtemplates?: { wikitext?: string } } = JSON.parse(await wiki.getText(url.toString()));
  const cap = Number(response.expandtemplates?.wikitext?.trim());
  if (!Number.isSafeInteger(cap) || cap <= 0) throw new Error("Missing Identity level cap in the wiki's MaxLevel template");
  return cap;
}

async function main() {
  const wiki = createWikiClient({
    userAgent: "limbus-team-builder-scraper/1.0",
    minDelayMs: 120,
  });

  // Resolve repo-root/data from packages/scraper
  const dataDir = resolve(process.cwd(), "../../data");

  await mkdir(dataDir, { recursive: true });

  /* ------------------ Identities ------------------ */

  const identityLevelCap = await scrapeIdentityLevelCap(wiki);
  const identityIndex = await scrapeIdentityIndex(wiki);
  const identities = [];

  for (const entry of identityIndex) {
    const wikitext = await wiki.getWikitextRaw(entry.page);
    identities.push(
      parseIdentityPage({
        page: entry.page,
        name: entry.name,
        wikitext,
        portraitUrl: entry.portraitUrl,
      }),
    );
  }

  /* ------------------ EGOs ------------------ */

  const egoIndex = await scrapeEgoIndex(wiki);
  const egos = [];

  for (const entry of egoIndex) {
    const wikitext = await wiki.getWikitextRaw(entry.page);
    egos.push(
      parseEgoPage({
        page: entry.page,
        name: entry.name,
        wikitext,
        portraitUrl: entry.portraitUrl,
      }),
    );
  }

  await refreshGameIds(dataDir, wiki, identities, egos);
  await writeFile(resolve(dataDir, "identities.json"), JSON.stringify(identities, null, 2), "utf8");
  await writeFile(resolve(dataDir, "egos.json"), JSON.stringify(egos, null, 2), "utf8");
  await writeFile(resolve(dataDir, "identity-level-cap.json"), `${identityLevelCap}\n`, "utf8");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
