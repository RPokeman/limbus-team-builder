import React from "react";
import { EGO_TIER_ORDER, type EgoRecord, type IdentityRecord, type TeamSlot } from "@limbus/core/types";
import { egoIconUrl, formationImageUrl, identityPortraitUrl } from "../../catalog/assets";
import { egoDisplayName } from "./filtering";

export function SelectedIdentityPanel({ slot, identity, egosByKey }: {
  slot: TeamSlot;
  identity?: IdentityRecord;
  egosByKey: Map<string, EgoRecord>;
}) {
  return (
    <section className="selector-equipped" aria-label="Equipped loadout">
      <h2>Selected Identity</h2>
      {identity && (
        <div className="selector-equipped-portrait" title={identity.name}>
          <img src={identityPortraitUrl(identity.page)} alt={identity.name}
            draggable={false} decoding="async" referrerPolicy="no-referrer" />
        </div>
      )}
      <ul className="selector-equipped-egos">
        {EGO_TIER_ORDER.map((tier) => {
          const ego = egosByKey.get(slot.egos[tier] ?? "");
          const glyph = formationImageUrl(`overlays/${tier.toLowerCase()}-${ego ? "equipped" : "empty"}`);
          return (
            <li key={tier} className="selector-equipped-ego" data-sin={ego?.affinity}
              title={ego?.name ?? `${tier} empty`}>
              <img className="selector-tier-glyph" src={glyph} alt={tier} draggable={false} />
              <span>{ego ? egoDisplayName(ego) : tier}</span>
              {ego && <img className="selector-equipped-ego-art" src={egoIconUrl(ego.page)} alt=""
                decoding="async" referrerPolicy="no-referrer" />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
