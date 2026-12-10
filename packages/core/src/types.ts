// packages/core/src/types.ts

export type SinnerId =
  | "Yi Sang"
  | "Faust"
  | "Don Quixote"
  | "Ryōshū"
  | "Meursault"
  | "Hong Lu"
  | "Heathcliff"
  | "Ishmael"
  | "Rodion"
  | "Sinclair"
  | "Outis"
  | "Gregor";

export const SINNER_ORDER: SinnerId[] = [
  "Yi Sang",
  "Faust",
  "Don Quixote",
  "Ryōshū",
  "Meursault",
  "Hong Lu",
  "Heathcliff",
  "Ishmael",
  "Rodion",
  "Sinclair",
  "Outis",
  "Gregor",
];

export type IdentityRarity = 1 | 2 | 3;

export const EGO_TIER_ORDER = ["ZAYIN", "TETH", "HE", "WAW", "ALEPH"] as const;
export type EgoTier = (typeof EGO_TIER_ORDER)[number];

// These come from your trusted JSON (lowercase).
export type Sin = "wrath" | "lust" | "sloth" | "gluttony" | "gloom" | "pride" | "envy";

export const SIN_ORDER: readonly Sin[] = ["wrath", "lust", "sloth", "gluttony", "gloom", "pride", "envy"];

// These come from your trusted JSON (lowercase).
export type PhysicalType =
  | "slash"
  | "pierce"
  | "blunt"
  | "guard"
  | "clashable_guard"
  | "evade"
  | "counter";

// These come from your trusted JSON (lowercase).
export type StatusTag =
  | "burn"
  | "bleed"
  | "tremor"
  | "rupture"
  | "sinking"
  | "poise"
  | "charge";

export interface SkillMeta {
  slot: "skill1" | "skill2" | "skill3" | "defense";
  sin: Sin;
  type: PhysicalType;
}

export interface IdentityStats {
  baseHp: number;
  hpGrowth: number;
  defenseLevelModifier: number;
  speed: [min: number, max: number];
  resistances: Record<"slash" | "pierce" | "blunt", number>;
}

export interface IdentityRecord {
  gameId?: number;
  page: string;
  name: string;
  prefix?: string;
  sinner: SinnerId;
  rarity: IdentityRarity;
  releaseDate: string;
  skills: SkillMeta[];
  affinities: Sin[];
  statusTags: StatusTag[];
  portraitUrl?: string;
  stats?: IdentityStats;
}

export interface EgoCost {
  wrath: number;
  lust: number;
  sloth: number;
  gluttony: number;
  gloom: number;
  pride: number;
  envy: number;
}

export interface EgoRecord {
  gameId?: number;
  page: string;
  name: string;
  sinner: SinnerId;
  tier: EgoTier;
  releaseDate: string | null;
  isDefault: boolean;
  affinity: Sin;
  type: PhysicalType;
  cost: EgoCost;
  statusTags: StatusTag[];
  portraitUrl?: string;
}

export interface Catalog {
  identities: IdentityRecord[];
  egos: EgoRecord[];
  identityLevelCap?: number;
}

export interface TeamSlot {
  // identity page key (matches identities.json "page")
  identityKey: string;
  // ego page keys by tier (matches egos.json "page")
  egos: Partial<Record<EgoTier, string>>;
  // Preserve the game's slot field when editing an imported loadout.
  slotType?: number;
}

export interface TeamState {
  slots: TeamSlot[]; // length 12, sinner order
  headerBit?: number;
}
