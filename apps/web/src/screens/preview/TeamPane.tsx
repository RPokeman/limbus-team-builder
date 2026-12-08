import React, { useMemo } from "react";
import { EGO_TIER_ORDER, SINNER_ORDER, type Catalog, type EgoRecord, type IdentityRecord,
  type SinnerId, type SkillMeta, type TeamSlot, type TeamState } from "@limbus/core/types";
import { egoIconUrl, identityPortraitUrl, physicalIconUrl, rarityBorderUrl } from "../../catalog/assets";
import type { DetailsMode } from "./DetailsToggle";

const sinnerMarks: Record<SinnerId, string> = {
  "Yi Sang": "YS", Faust: "FA", "Don Quixote": "DQ", "Ryōshū": "RY",
  Meursault: "ME", "Hong Lu": "HL", Heathcliff: "HC", Ishmael: "IS",
  Rodion: "RO", Sinclair: "SI", Outis: "OU", Gregor: "GR",
};

const skillRows = [
  { slot: "skill1", label: "I" },
  { slot: "skill2", label: "II" },
  { slot: "skill3", label: "III" },
  { slot: "defense", label: "DEF" },
] as const;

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
            {identity && (
              <img
                className="preview-card-portrait"
                src={identityPortraitUrl(identity.page)}
                alt=""
                draggable={false}
                decoding="async"
                referrerPolicy="no-referrer"
              />
            )}
            <img
              className="preview-card-frame"
              src={rarityBorderUrl(identity?.rarity ?? 1)}
              alt=""
              draggable={false}
              decoding="async"
            />
            <span className="preview-card-rarity" aria-hidden="true">{"0".repeat(identity?.rarity ?? 1)}</span>
            <span className="preview-card-emblem" title={sinner} aria-hidden="true">{sinnerMarks[sinner]}</span>
            <span
              id={`preview-card-description-${index}`}
              className={detailsMode === "min" ? "preview-card-name" : "preview-sr-only"}
            >
              {label}
            </span>
            {detailsMode === "skills" && <SkillOverlay identity={identity} />}
            {detailsMode === "ego" && <EgoOverlay slot={slot} egos={egos} />}
          </button>
        );
      })}
    </div>
  );
}

function SkillOverlay({ identity }: { identity?: IdentityRecord }) {
  return (
    <span className="preview-card-overlay preview-skill-overlay">
      {skillRows.map(({ slot, label }) => {
        const skill: SkillMeta | undefined = identity?.skills.find((entry) => entry.slot === slot);
        return (
          <span className="preview-skill-row" data-sin={skill?.sin} key={slot} title={skill?.type.replaceAll("_", " ") ?? "Skill data unavailable"}>
            <span>{label}</span>
            {skill ? (
              <img src={physicalIconUrl(skill.type)} alt={`${skill.sin} ${skill.type.replaceAll("_", " ")}`} />
            ) : (
              <span aria-label="Skill data unavailable">—</span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function EgoOverlay({ slot, egos }: { slot?: TeamSlot; egos: Map<string, EgoRecord> }) {
  return (
    <span className="preview-card-overlay preview-ego-overlay">
      {EGO_TIER_ORDER.map((tier) => {
        const key = slot?.egos[tier];
        const ego = key ? egos.get(key) : undefined;
        const sinnerSuffix = ego ? ` ${ego.sinner}` : "";
        const name = ego?.name.endsWith(sinnerSuffix) ? ego.name.slice(0, -sinnerSuffix.length) : ego?.name;
        return (
          <span key={tier} className="preview-ego-row" data-sin={ego?.affinity} title={name ?? `${tier} empty`}>
            <span className="preview-ego-tier">{tier}</span>
            {ego && (
              <>
                <span className="preview-ego-name">{name}</span>
                <img src={egoIconUrl(ego.page)} alt="" decoding="async" referrerPolicy="no-referrer" />
              </>
            )}
          </span>
        );
      })}
    </span>
  );
}
