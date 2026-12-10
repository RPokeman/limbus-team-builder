import React from "react";
import { SINNER_ORDER, SIN_ORDER, type EgoRecord, type IdentityRecord, type TeamState } from "@limbus/core/types";
import { egoPortraitUrl, selectorImageUrl, sinIconUrl, sinnerEmblemRingUrl, sinnerEmblemUrl } from "../../catalog/assets";
import { formatIdentityName, IdentityCardArt, SkillOverlay } from "../preview/TeamPane";
import { egoDisplayName, type SelectorMode } from "./filtering";
import { IdentityStatsOverlay } from "./IdentityStatsOverlay";
import type { IdentityDetailMode } from "./SelectorScreen";
import { VerticalDragScroll } from "./VerticalDragScroll";

export function CatalogGrid({
  mode, orderedKeys, byIdentityKey, byEgoKey, teamState, details, levelCap, showEgoCosts, onPickIdentity, onPickEgo,
}: {
  mode: SelectorMode;
  orderedKeys: string[];
  byIdentityKey: Map<string, IdentityRecord>;
  byEgoKey: Map<string, EgoRecord>;
  teamState: TeamState;
  details: IdentityDetailMode;
  levelCap: number;
  showEgoCosts: boolean;
  onPickIdentity: (key: string) => void;
  onPickEgo: (key: string) => void;
}) {
  return (
    <VerticalDragScroll>
      {!orderedKeys.length && <p className="selector-empty" role="status">No matches for these filters.</p>}
      <div className="selector-cards" data-mode={mode} data-details={details}>
        {orderedKeys.map((key) => {
          if (mode === "identities") {
            const identity = byIdentityKey.get(key);
            if (!identity) return null;
            const slot = teamState.slots[SINNER_ORDER.indexOf(identity.sinner)];
            const active = slot?.identityKey === key;
            const enabled = identity.gameId !== undefined;
            const title = enabled ? identity.name : `${identity.name} (team code ID pending)`;
            const statsId = details === "stats" ? `selector-stats-${key}` : undefined;
            return (
              <button key={key} type="button" className="preview-card selector-identity-card" title={enabled ? undefined : title}
                aria-label={title} aria-describedby={statsId} aria-pressed={active} disabled={!enabled} onClick={() => onPickIdentity(key)}>
                <IdentityCardArt identity={identity} sinner={identity.sinner} catalog />
                <span className="preview-card-name" aria-hidden="true">{formatIdentityName(identity.prefix || identity.name, identity.gameId)}</span>
                {active && <img className="selector-selected" src={selectorImageUrl("selected")} alt="" draggable={false} />}
                {details === "skills" && <SkillOverlay identity={identity} />}
                {statsId && <IdentityStatsOverlay stats={identity.stats} level={levelCap} id={statsId} />}
              </button>
            );
          }

          const ego = byEgoKey.get(key);
          if (!ego) return null;
          const slot = teamState.slots[SINNER_ORDER.indexOf(ego.sinner)];
          const active = slot?.egos[ego.tier] === key;
          const enabled = ego.gameId !== undefined;
          const title = enabled ? ego.name : `${ego.name} (team code ID pending)`;
          return (
            <button key={key} type="button" className="selector-ego-card" title={title} aria-label={title}
              aria-pressed={active} disabled={!enabled} data-sin={ego.affinity} onClick={() => onPickEgo(key)}>
              <img className="selector-ego-art" src={egoPortraitUrl(ego.page)} alt={ego.name}
                loading="lazy" decoding="async" referrerPolicy="no-referrer" draggable={false} />
              <span className="preview-card-emblem" aria-hidden="true">
                <img className="preview-emblem-ring" src={sinnerEmblemRingUrl(1)} alt="" draggable={false} />
                <img className="preview-emblem-icon" src={sinnerEmblemUrl(ego.sinner)} alt="" draggable={false} />
              </span>
              <span className="selector-ego-label">
                <img className="selector-ego-tier" src={selectorImageUrl(`ego-${ego.tier.toLowerCase()}`)} alt={ego.tier} draggable={false} />
                <span>{egoDisplayName(ego)}</span>
              </span>
              {active && <img className="selector-selected" src={selectorImageUrl("selected")} alt="" draggable={false} />}
              {showEgoCosts && (
                <span className="selector-ego-costs" aria-label="Sin costs">
                  {SIN_ORDER.filter((sin) => ego.cost[sin] > 0).map((sin) => (
                    <span key={sin}><img src={sinIconUrl(sin)} alt={sin} draggable={false} />{ego.cost[sin]}</span>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </VerticalDragScroll>
  );
}
