import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { WikiClient } from "./wiki.ts";

type CatalogEntry = { page: string; name: string; sinner: string };
type IdentityEntry = CatalogEntry & { releaseDate: string };
type IdMap = Record<string, number>;
type GameIds = { identities: IdMap; egos: IdMap };

function pageKey(name: string): string {
  return name.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function sinnerPrefix(gameId: number): number {
  return gameId - gameId % 100;
}

function sortMap(ids: IdMap): IdMap {
  return Object.fromEntries(Object.keys(ids).sort().map((page) => [page, ids[page]]));
}

function bySinner<T extends CatalogEntry>(records: T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const record of records) {
    const group = groups.get(record.sinner) ?? [];
    group.push(record);
    groups.set(record.sinner, group);
  }
  return groups;
}

// Identities have followed release-date order within each Sinner since launch.
function appendIdentityIds(records: IdentityEntry[], current: IdMap): IdMap {
  const next = { ...current };
  for (const group of bySinner(records).values()) {
    const known = group.filter((record) => current[record.page] !== undefined)
      .sort((a, b) => current[a.page] - current[b.page]);
    const latest = known.at(-1);
    if (!latest) continue;

    const latestId = current[latest.page];
    const prefix = sinnerPrefix(latestId);
    const storedIds = Object.values(current).filter((id) => sinnerPrefix(id) === prefix);
    // A partial scrape must include the latest anchor before it can extend its sequence.
    if (latestId !== Math.max(...storedIds)) continue;
    if (known.some((record, i) => i > 0 && record.releaseDate < known[i - 1].releaseDate)) continue;

    const pending = group.filter((record) => current[record.page] === undefined)
      .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));
    if (pending.some((record) => record.releaseDate <= latest.releaseDate)) continue;

    for (const [i, record] of pending.entries()) {
      // Once a date is tied, the wiki's release dates cannot resolve the order.
      if (record.releaseDate === pending[i + 1]?.releaseDate || latestId + i + 1 >= prefix + 100) break;
      next[record.page] = latestId + i + 1;
    }
  }
  return sortMap(next);
}

function egoModuleOrder(wikitext: string): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  const rows = /^\s*\["([^"]+)"\]\s*=\s*\{[^\n]*?\bsinner\s*=\s*"([^"]+)"/gm;
  for (const [, title, sinner] of wikitext.matchAll(rows)) {
    const entries = groups.get(sinner) ?? [];
    entries.push(pageKey(title));
    groups.set(sinner, entries);
  }
  return groups;
}

// The module lists E.G.O in game-ID order across all risk tiers for each Sinner.
function appendEgoIds(records: CatalogEntry[], current: IdMap, wikitext: string): IdMap {
  const next = { ...current };
  const order = egoModuleOrder(wikitext);
  for (const [sinner, group] of bySinner(records)) {
    const keys = order.get(sinner);
    const anchor = group.find((record) => current[record.page] !== undefined);
    if (!keys || !anchor || new Set(keys).size !== keys.length) continue;

    const prefix = sinnerPrefix(current[anchor.page]);
    const positions = new Map(keys.map((key, i) => [key, i + 1]));
    const known = Object.entries(current).filter(([, id]) => sinnerPrefix(id) === prefix);
    // Existing entries pin the wiki's ordering, including base and alternate ZAYIN.
    if (known.some(([page, id]) => positions.get(pageKey(page)) !== id - prefix)) continue;
    const lastId = Math.max(...known.map(([, id]) => id));

    const candidates = new Map<number, CatalogEntry[]>();
    for (const record of group) {
      if (current[record.page] !== undefined) continue;
      const position = positions.get(pageKey(record.page)) ?? positions.get(pageKey(record.name));
      if (position !== undefined && prefix + position > lastId && position < 100) {
        const matches = candidates.get(position) ?? [];
        matches.push(record);
        candidates.set(position, matches);
      }
    }
    for (const [position, matches] of candidates) {
      if (matches.length === 1) next[matches[0].page] = prefix + position;
    }
  }
  return sortMap(next);
}

export function inferGameIds(
  current: GameIds,
  identities: IdentityEntry[],
  egos: CatalogEntry[],
  egoModule: string,
): GameIds {
  return {
    identities: appendIdentityIds(identities, current.identities),
    egos: appendEgoIds(egos, current.egos, egoModule),
  };
}

export async function refreshGameIds(
  dataDir: string,
  wiki: WikiClient,
  identities: IdentityEntry[],
  egos: CatalogEntry[],
) {
  const file = join(dataDir, "game-ids.json");
  const current = JSON.parse(await readFile(file, "utf8")) as GameIds;
  const egoModule = await wiki.getWikitextRaw("Module:EGO/data").catch((error: unknown) => {
    console.warn("Keeping saved E.G.O game IDs because the wiki module was unavailable:", error);
    return "";
  });
  const next = inferGameIds(current, identities, egos, egoModule);
  const missing = [
    ...identities.filter(({ page }) => next.identities[page] === undefined),
    ...egos.filter(({ page }) => next.egos[page] === undefined),
  ];
  if (missing.length) console.warn("Waiting for game IDs:", missing.map(({ name }) => name).join(", "));
  await writeFile(file, `${JSON.stringify(next, null, 2)}\n`, "utf8");
}
