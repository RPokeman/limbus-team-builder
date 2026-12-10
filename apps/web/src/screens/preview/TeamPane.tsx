import React, { useMemo } from "react";
import { EGO_TIER_ORDER, SINNER_ORDER, type Catalog, type EgoRecord, type IdentityRecord,
  type SinnerId, type SkillMeta, type TeamSlot, type TeamState } from "@limbus/core/types";
import { egoIconUrl, formationImageUrl, identityPortraitUrl, physicalIconUrl, rarityBorderUrl, rarityMarkUrl,
  sinnerEmblemRingUrl, sinnerEmblemUrl, skillFrameUrl } from "../../catalog/assets";
import type { DetailsMode } from "./DetailsToggle";
import identityNameBreaks from "../../../../../data/identity-name-breaks.json";

const nameBreaksByGameId: Partial<Record<number, { title: string; breaks: number[] }>> = identityNameBreaks;

export function formatIdentityName(label: string, gameId?: number) {
  const layout = gameId === undefined ? undefined : nameBreaksByGameId[gameId];
  if (layout?.title !== label) return label;

  let start = 0;
  return [...layout.breaks, label.length].map((end) => {
    const line = label.slice(start, end).trim();
    start = end;
    return line;
  }).join("\n");
}

const skillRows = [
  { slot: "skill1", label: "I", number: 1 },
  { slot: "skill2", label: "II", number: 2 },
  { slot: "skill3", label: "III", number: 3 },
  { slot: "defense", label: "DEF", number: null },
] as const;

export function IdentityCardArt({ identity, sinner, catalog = false }: {
  identity?: IdentityRecord;
  sinner: SinnerId;
  catalog?: boolean;
}) {
  const rarity = identity?.rarity ?? 1;
  return (
    <>
      <span className="preview-card-art" aria-hidden={!catalog}>
        {identity && (
          <img
            className="preview-card-portrait"
            src={identityPortraitUrl(identity.page)}
            alt={catalog ? identity.name : ""}
            loading={catalog ? "lazy" : undefined}
            draggable={false}
            decoding="async"
            referrerPolicy="no-referrer"
          />
        )}
      </span>
      <img className="preview-card-frame" src={rarityBorderUrl(rarity)} alt="" draggable={false} decoding="async" />
      <img className="preview-card-rarity" src={rarityMarkUrl(rarity)} alt="" draggable={false} />
      <span className="preview-card-emblem" aria-hidden="true">
        <img className="preview-emblem-ring" src={sinnerEmblemRingUrl(rarity)} alt="" draggable={false} />
        <img className="preview-emblem-icon" src={sinnerEmblemUrl(sinner)} alt="" draggable={false} />
      </span>
    </>
  );
}

export default function TeamPane({
  dataset,
  team,
  detailsMode,
  onClickCard,
}: {
  dataset: Catalog;
  team: TeamState;
  detailsMode: DetailsMode;
  onClickCard: (slotIndex: number) => void;
}) {
  const identities = useMemo(() => new Map(dataset.identities.map((id) => [id.page, id])), [dataset.identities]);
  const egos = useMemo(() => new Map(dataset.egos.map((ego) => [ego.page, ego])), [dataset.egos]);

  return (
    <div className="preview-roster-grid" data-view={detailsMode}>
      {SINNER_ORDER.map((sinner, index) => {
        const slot = team.slots[index];
        const identity = slot ? identities.get(slot.identityKey) : undefined;
        const rarity = identity?.rarity ?? 1;
        const label = identity?.prefix || identity?.name || sinner;
        const action = detailsMode === "ego" ? "Edit E.G.O." : "Edit Identity";

        return (
          <button
            key={sinner}
            type="button"
            className="preview-card"
            aria-label={`${action} for ${sinner}`}
            aria-describedby={`preview-card-description-${index}`}
            onClick={() => onClickCard(index)}
          >
            <IdentityCardArt identity={identity} sinner={sinner} />
            <span
              id={`preview-card-description-${index}`}
              className={detailsMode === "min" ? "preview-card-name" : "preview-sr-only"}
            >
              {detailsMode === "min" ? formatIdentityName(label, identity?.gameId) : label}
              <span className="preview-sr-only">, {"0".repeat(rarity)} rarity</span>
            </span>
            {detailsMode === "skills" && <SkillOverlay identity={identity} />}
            {detailsMode === "ego" && <EgoOverlay slot={slot} egos={egos} />}
            <span className="preview-card-hover" aria-hidden="true">Edit Team</span>
          </button>
        );
      })}
    </div>
  );
}

export function SkillOverlay({ identity }: { identity?: IdentityRecord }) {
  return (
    <span className="preview-card-overlay preview-skill-overlay">
      {skillRows.map(({ slot, label, number }) => {
        const skill: SkillMeta | undefined = identity?.skills.find((entry) => entry.slot === slot);
        const frame = skill && (number ? skillFrameUrl(skill.sin, number) : formationImageUrl("overlays/defense"));
        return (
          <span className="preview-skill-row" key={slot} title={skill?.type.replaceAll("_", " ") ?? "Skill data unavailable"}>
            <span>{label}</span>
            {skill ? (
              <span className="preview-skill-icon" style={{ backgroundImage: `url("${frame}")` }}>
                <img src={physicalIconUrl(skill.type)} alt={`${skill.sin} ${skill.type.replaceAll("_", " ")}`} />
              </span>
            ) : (
              <span aria-label="Skill data unavailable">—</span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export function EgoOverlay({ slot, egos }: { slot?: TeamSlot; egos: Map<string, EgoRecord> }) {
  return (
    <span className="preview-card-overlay preview-ego-overlay">
      {EGO_TIER_ORDER.map((tier) => {
        const key = slot?.egos[tier];
        const ego = key ? egos.get(key) : undefined;
        const sinnerSuffix = ego ? ` ${ego.sinner}` : "";
        const name = ego?.name.endsWith(sinnerSuffix) ? ego.name.slice(0, -sinnerSuffix.length) : ego?.name;
        const tierIcon = formationImageUrl(`overlays/${tier.toLowerCase()}-${ego ? "equipped" : "empty"}`);
        return (
          <span key={tier} className="preview-ego-row" data-sin={ego?.affinity} title={name ?? `${tier} empty`}>
            <img className="preview-ego-tier" src={tierIcon} alt={tier} draggable={false} />
            {ego && (
              <>
                <span className="preview-ego-name">{name}</span>
                <img className="preview-ego-portrait" src={egoIconUrl(ego.page)} alt="" decoding="async" referrerPolicy="no-referrer" />
              </>
            )}
          </span>
        );
      })}
    </span>
  );
}
