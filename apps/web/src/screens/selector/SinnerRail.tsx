import React from "react";
import { SINNER_ORDER, type IdentityRecord, type TeamState } from "@limbus/core/types";
import { identityPortraitUrl } from "../../catalog/assets";
import type { SinnerFilter } from "./filtering";

export function SinnerRail({ sinnerFilter, onSelect, teamState, identitiesByKey }: {
  sinnerFilter: SinnerFilter;
  onSelect: (sinner: SinnerFilter) => void;
  teamState: TeamState;
  identitiesByKey: Map<string, IdentityRecord>;
}) {
  return (
    <nav className="selector-sinners" aria-label="Filter by Sinner">
      <div className="selector-sinner-list">
        <button type="button" className="selector-button selector-all-sinners" aria-label="All Sinners"
          aria-pressed={sinnerFilter === "ALL"} onClick={() => onSelect("ALL")}>All</button>
        {SINNER_ORDER.map((name, index) => {
          const identity = identitiesByKey.get(teamState.slots[index]?.identityKey ?? "");
          return (
            <button key={name} type="button" className="selector-sinner" title={name} aria-label={name}
              aria-pressed={sinnerFilter === index} onClick={() => onSelect(index)}>
              {identity && <img src={identityPortraitUrl(identity.page)} alt="" draggable={false}
                decoding="async" referrerPolicy="no-referrer" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
