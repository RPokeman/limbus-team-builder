import React, { useEffect, useMemo, useRef, useState } from "react";

import { EGO_TIER_ORDER, SINNER_ORDER, type Catalog, type EgoRecord, type IdentityRecord, type TeamState } from "@limbus/core/types";

import { SinnerRail } from "./SinnerRail";
import { ModeToggle } from "./ModeToggle";
import { MiniFilterButton } from "./MiniFilterButton";
import { SelectedIdentityPanel } from "./SelectedIdentityPanel";
import { CatalogGrid } from "./CatalogGrid";

import FilterPanel from "./FilterPanel";
import {
  type SelectorMode,
  type IdentityFilterState,
  type EgoFilterState,
  type SinnerFilter,
  emptyIdentityFilters,
  emptyEgoFilters,
  recordMatchesIdentityFilters,
  recordMatchesEgoFilters,
} from "./filtering";
import "./selector-layout.css";

function dateForAscending(d?: string | null): number {
  if (!d) return Number.NEGATIVE_INFINITY;
  const t = Date.parse(d);
  return Number.isFinite(t) ? t : Number.NEGATIVE_INFINITY;
}

function compareReleaseAndName(a: IdentityRecord | EgoRecord, b: IdentityRecord | EgoRecord): number {
  return dateForAscending(a.releaseDate) - dateForAscending(b.releaseDate) || a.name.localeCompare(b.name);
}

export default function SelectorScreen(props: {
  dataset: Catalog;
  teamState: TeamState;
  setTeamState: React.Dispatch<React.SetStateAction<TeamState>>;
  onBack: () => void;

  initialSinnerIndex?: number;
  initialMode?: SelectorMode;
}) {
  const { dataset, teamState, setTeamState, onBack, initialSinnerIndex, initialMode } = props;

  const [sinnerFilter, setSinnerFilter] = useState<SinnerFilter>(
    typeof initialSinnerIndex === "number" ? initialSinnerIndex : "ALL"
  );
  const [mode, setMode] = useState<SelectorMode>(initialMode ?? "identities");
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);

  const [identityFilters, setIdentityFilters] = useState<IdentityFilterState>(() => emptyIdentityFilters());
  const [egoFilters, setEgoFilters] = useState<EgoFilterState>(() => emptyEgoFilters());

  const [orderedKeys, setOrderedKeys] = useState<string[]>([]);
  const selectedSinnerIndex = sinnerFilter === "ALL" ? null : sinnerFilter;
  const selectedSinnerName = selectedSinnerIndex == null ? null : SINNER_ORDER[selectedSinnerIndex];

  const byIdentityKey = useMemo(
    () => new Map(dataset.identities.map((record) => [record.page, record])),
    [dataset.identities],
  );
  const byEgoKey = useMemo(
    () => new Map(dataset.egos.map((record) => [record.page, record])),
    [dataset.egos],
  );

  const teamStateRef = useRef(teamState);
  useEffect(() => {
    teamStateRef.current = teamState;
  }, [teamState]);

  useEffect(() => {
    // Sort with the latest team when the view changes. Equipping a card keeps its place.
    const { slots } = teamStateRef.current;
    const matchesSinner = (record: IdentityRecord | EgoRecord) =>
      selectedSinnerName === null || record.sinner === selectedSinnerName;

    if (mode === "identities") {
      const equipped = (record: IdentityRecord) =>
        slots[SINNER_ORDER.indexOf(record.sinner)]?.identityKey === record.page;
      const ordered = dataset.identities
        .filter((record) => matchesSinner(record) && recordMatchesIdentityFilters(record, identityFilters))
        .sort((a, b) =>
          Number(equipped(b)) - Number(equipped(a)) ||
          a.rarity - b.rarity ||
          compareReleaseAndName(a, b),
        );
      setOrderedKeys(ordered.map((record) => record.page));
      return;
    }

    const equipped = (record: EgoRecord) =>
      slots[SINNER_ORDER.indexOf(record.sinner)]?.egos[record.tier] === record.page;
    const ordered = dataset.egos
      .filter((record) => matchesSinner(record) && recordMatchesEgoFilters(record, egoFilters))
      .sort((a, b) =>
        Number(equipped(b)) - Number(equipped(a)) ||
        EGO_TIER_ORDER.indexOf(a.tier) - EGO_TIER_ORDER.indexOf(b.tier) ||
        compareReleaseAndName(a, b),
      );
    setOrderedKeys(ordered.map((record) => record.page));
  }, [mode, selectedSinnerName, dataset.identities, dataset.egos, identityFilters, egoFilters]);

  function clearFilters(targetMode: SelectorMode) {
    if (targetMode === "identities") setIdentityFilters(emptyIdentityFilters());
    else setEgoFilters(emptyEgoFilters());
  }

  function changeMode(nextMode: SelectorMode) {
    if (nextMode === mode) return;
    clearFilters(nextMode);
    setMode(nextMode);
  }

  function onPickIdentity(page: string) {
    const identity = byIdentityKey.get(page);
    if (!identity) return;
    const index = SINNER_ORDER.indexOf(identity.sinner);

    setTeamState((previous) => {
      const slot = previous.slots[index];
      if (!slot || slot.identityKey === page) return previous;
      const next = structuredClone(previous);
      next.slots[index].identityKey = page;
      return next;
    });
  }

  function onPickEgo(page: string) {
    const ego = byEgoKey.get(page);
    if (!ego) return;
    const index = SINNER_ORDER.indexOf(ego.sinner);
    const { tier } = ego;

    setTeamState((previous) => {
      const slot = previous.slots[index];
      if (!slot) return previous;
      const isEquipped = slot.egos[tier] === page;
      if (isEquipped && tier === "ZAYIN") return previous;

      const next = structuredClone(previous);
      const nextEgos = next.slots[index].egos;
      if (isEquipped) delete nextEgos[tier];
      else nextEgos[tier] = page;
      return next;
    });
  }

  return (
    <main className="selector-screen">
      <SinnerRail
        sinnerFilter={sinnerFilter}
        onBack={onBack}
        onSelect={setSinnerFilter}
        teamState={teamState}
        identitiesByKey={byIdentityKey}
      />

      <section className="selector-catalog" aria-label="Catalog">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            padding: "10px 12px",
            borderBottom: "1px solid #1e1e22",
            background: "linear-gradient(180deg, #17171d, #121218)",
          }}
        >
          <div style={{ marginRight: "auto", fontWeight: 700, letterSpacing: 0.5 }}>{mode === "identities" ? "Identities" : "E.G.O"}</div>

          <ModeToggle mode={mode} setMode={changeMode} />

          <MiniFilterButton open={filterPanelOpen} onToggle={() => setFilterPanelOpen((v) => !v)} />
        </div>

        <div style={{ position: "relative", minHeight: 0, minWidth: 0 }}>
          <CatalogGrid
            mode={mode}
            orderedKeys={orderedKeys}
            byIdentityKey={byIdentityKey}
            byEgoKey={byEgoKey}
            teamState={teamState}
            onPickIdentity={onPickIdentity}
            onPickEgo={onPickEgo}
          />
        </div>
      </section>

      <aside className="selector-detail-column" aria-label="Equipped loadout">
        {selectedSinnerIndex != null && (
          <SelectedIdentityPanel
            sinnerIndex={selectedSinnerIndex}
            sinnerName={selectedSinnerName}
            teamState={teamState}
            identitiesByKey={byIdentityKey}
            egosByKey={byEgoKey}
          />
        )}

        <FilterPanel
          open={filterPanelOpen}
          mode={mode}
          identityFilters={identityFilters}
          setIdentityFilters={setIdentityFilters}
          egoFilters={egoFilters}
          setEgoFilters={setEgoFilters}
          onClose={() => setFilterPanelOpen(false)}
          onClear={() => clearFilters(mode)}
        />
      </aside>
    </main>
  );
}
