import type { Catalog, EgoRecord, IdentityRecord, Sin, SinnerId } from "@limbus/core/types";

const assetBaseUrl = import.meta.env.BASE_URL.replace(/\/+$/, "");

function assetUrl(path: string) {
  return `${assetBaseUrl}/${path.replace(/^\/+/, "")}`;
}

type Portraits = {
  identities: Record<string, string>;
  egos: Record<string, string>;
};

let portraits: Portraits | null = null;

function indexPortraits(records: (IdentityRecord | EgoRecord)[]): Record<string, string> {
  const urls: Record<string, string> = {};
  for (const record of records) {
    const page = String(record?.page ?? "");
    const url = String(record?.portraitUrl ?? "");
    if (page && url) urls[page] = url;
  }
  return urls;
}

export function setPortraits(catalog: Catalog) {
  portraits = {
    identities: indexPortraits(catalog.identities),
    egos: indexPortraits(catalog.egos),
  };
}

export function identityPortraitUrl(identityPage: string) {
  const url = portraits?.identities[identityPage];
  if (url) return url;
  return assetUrl(`images/identities/${encodeURIComponent(identityPage)}.png`);
}

export function egoIconUrl(egoPage: string) {
  const url = portraits?.egos[egoPage];
  if (url) return url;
  return assetUrl(`images/egos/${encodeURIComponent(egoPage)}.png`);
}

export function egoPortraitUrl(egoPage: string) {
  const url = egoIconUrl(egoPage);
  return url.replace(/^(https:\/\/limbuscompany\.wiki\.gg\/images\/)thumb\/([^/]+)\/\d+px-[^/]+$/, "$1$2");
}

export function rarityBorderUrl(rarity: number) {
  return assetUrl(`images/types/rarity_border/rarity_${rarity}.png`);
}

export function rarityMarkUrl(rarity: number) {
  return assetUrl(`images/types/rarity_mark/rarity_${rarity}.png`);
}

const formationImages = "images/ui/formation";

export function formationImageUrl(path: string) {
  return assetUrl(`${formationImages}/${path}.png`);
}

export function selectorImageUrl(name: string) {
  return assetUrl(`images/ui/selector/${name}.png`);
}

export type PreviewControlIconName = "rename" | "copy" | "reset" | "identity" | "ego" | "details";

export function previewControlIconUrl(name: PreviewControlIconName) {
  return formationImageUrl(`controls/${name}`);
}

const sinnerEmblemDirectory = "images/types/sinner_emblem";
const sinnerEmblemNames: Record<SinnerId, string> = {
  "Yi Sang": "yi-sang",
  Faust: "faust",
  "Don Quixote": "don-quixote",
  "Ryōshū": "ryoshu",
  Meursault: "meursault",
  "Hong Lu": "hong-lu",
  Heathcliff: "heathcliff",
  Ishmael: "ishmael",
  Rodion: "rodion",
  Sinclair: "sinclair",
  Outis: "outis",
  Gregor: "gregor",
};

export function sinnerEmblemRingUrl(rarity: number) {
  return assetUrl(`${sinnerEmblemDirectory}/ring_${rarity}.png`);
}

export function sinnerEmblemUrl(sinner: SinnerId) {
  return assetUrl(`${sinnerEmblemDirectory}/${sinnerEmblemNames[sinner]}.png`);
}

export function sinIconUrl(sin: Sin) {
  return formationImageUrl(`sin/${sin}`);
}

export function skillFrameUrl(sin: Sin, slot: 1 | 2 | 3) {
  return assetUrl(`images/types/skill_bg/${sin}_${slot}.png`);
}

export function physicalIconUrl(attackType: string) {
  const map: Record<string, string> = {
    slash: "Slash.png",
    pierce: "Pierce.png",
    blunt: "Blunt.png",
    guard: "Guard.png",
    evade: "Evade.png",
    counter: "Counter.png",
    clashable_guard: "Clashable_Guard.png",
  };
  const file = map[attackType] ?? "Slash.png";
  return assetUrl(`images/types/physical/${file}`);
}
