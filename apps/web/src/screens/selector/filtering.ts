import { EGO_TIER_ORDER, type EgoRecord, type EgoTier, type IdentityRarity, type IdentityRecord, type IdentityStats, type PhysicalType, type Sin, type StatusTag } from "@limbus/core/types";

export type SelectorMode = "identities" | "ego";
export type SinnerFilter = "ALL" | number;
export type SortKey = "rank" | "name" | "speed" | "defense" | "hp" | "slash" | "pierce" | "blunt";
export type SortOrder = { key: SortKey; direction: "asc" | "desc" };
export const defaultSort: SortOrder = { key: "rank", direction: "desc" };

export function egoDisplayName(ego: EgoRecord): string {
  const suffix = ` ${ego.sinner}`;
  return ego.name.endsWith(suffix) ? ego.name.slice(0, -suffix.length) : ego.name;
}

export function identityHp(stats: IdentityStats, level: number): number {
  return Math.round(stats.baseHp + stats.hpGrowth * level);
}

export function compareCatalogRecords(a: IdentityRecord | EgoRecord, b: IdentityRecord | EgoRecord, sort: SortOrder, level: number) {
  const direction = sort.direction === "asc" ? 1 : -1;
  if (sort.key === "name") return a.name.localeCompare(b.name) * direction;
  if (sort.key === "rank") {
    const rank = (record: IdentityRecord | EgoRecord) => "rarity" in record ? record.rarity : EGO_TIER_ORDER.indexOf(record.tier);
    return (rank(a) - rank(b)) * direction;
  }
  const aStats = "rarity" in a ? a.stats : undefined;
  const bStats = "rarity" in b ? b.stats : undefined;
  if (!aStats || !bStats) return Number(Boolean(bStats)) - Number(Boolean(aStats));
  switch (sort.key) {
    case "speed":
      return (aStats.speed[1] - bStats.speed[1] || aStats.speed[0] - bStats.speed[0]) * direction;
    case "defense":
      return (aStats.defenseLevelModifier - bStats.defenseLevelModifier) * direction;
    case "hp":
      return (identityHp(aStats, level) - identityHp(bStats, level)) * direction;
    default:
      return (aStats.resistances[sort.key] - bStats.resistances[sort.key]) * direction;
  }
}

export type IdentityFilterState = {
  rarity: Set<IdentityRarity>;
  attackType: Set<PhysicalType>;
  affinity: Set<Sin>;
  keyword: Set<StatusTag>;
};

export type EgoFilterState = {
  tier: Set<EgoTier>;
  attackType: Set<PhysicalType>;
  affinity: Set<Sin>;
  keyword: Set<StatusTag>;
};

export const ID_RARITIES: Array<{ label: string; value: IdentityRarity }> = [
  { label: "0", value: 1 },
  { label: "00", value: 2 },
  { label: "000", value: 3 },
];

export const ATTACK_TYPES: Array<{ label: string; value: PhysicalType }> = [
  { label: "Slash", value: "slash" },
  { label: "Pierce", value: "pierce" },
  { label: "Blunt", value: "blunt" },
];

export const AFFINITIES: Array<{ label: string; value: Sin }> = [
  { label: "Wrath", value: "wrath" },
  { label: "Lust", value: "lust" },
  { label: "Sloth", value: "sloth" },
  { label: "Glut.", value: "gluttony" },
  { label: "Gloom", value: "gloom" },
  { label: "Pride", value: "pride" },
  { label: "Envy", value: "envy" },
];

export const KEYWORDS: Array<{ label: string; value: StatusTag }> = [
  { label: "Burn", value: "burn" },
  { label: "Bleed", value: "bleed" },
  { label: "Tremor", value: "tremor" },
  { label: "Rupture", value: "rupture" },
  { label: "Sinking", value: "sinking" },
  { label: "Poise", value: "poise" },
  { label: "Charge", value: "charge" },
];

export function emptyIdentityFilters(): IdentityFilterState {
  return { rarity: new Set(), attackType: new Set(), affinity: new Set(), keyword: new Set() };
}

export function emptyEgoFilters(): EgoFilterState {
  return { tier: new Set(), attackType: new Set(), affinity: new Set(), keyword: new Set() };
}

export function toggleInSet<T>(s: Set<T>, v: T): Set<T> {
  const next = new Set(s);
  if (next.has(v)) next.delete(v);
  else next.add(v);
  return next;
}

// Each group matches any selected value. Every active group must match.
export function recordMatchesIdentityFilters(record: IdentityRecord, filters: IdentityFilterState): boolean {
  return (
    (filters.rarity.size === 0 || filters.rarity.has(record.rarity)) &&
    (filters.attackType.size === 0 || record.skills.some((skill) => filters.attackType.has(skill.type))) &&
    (filters.affinity.size === 0 || record.affinities.some((sin) => filters.affinity.has(sin))) &&
    (filters.keyword.size === 0 || record.statusTags.some((tag) => filters.keyword.has(tag)))
  );
}

export function recordMatchesEgoFilters(record: EgoRecord, filters: EgoFilterState): boolean {
  return (
    (filters.tier.size === 0 || filters.tier.has(record.tier)) &&
    (filters.attackType.size === 0 || filters.attackType.has(record.type)) &&
    (filters.affinity.size === 0 || filters.affinity.has(record.affinity)) &&
    (filters.keyword.size === 0 || record.statusTags.some((tag) => filters.keyword.has(tag)))
  );
}
