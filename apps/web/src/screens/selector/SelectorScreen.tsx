import React, { useEffect, useMemo, useRef, useState } from "react";
import { SINNER_ORDER, type Catalog, type EgoRecord, type IdentityRecord, type TeamState } from "@limbus/core/types";
import { formationImageUrl, previewControlIconUrl, selectorImageUrl, sinnerEmblemUrl } from "../../catalog/assets";
import { DetailsSwitch } from "../preview/DetailsToggle";
import { SinnerRail } from "./SinnerRail";
import { SelectedIdentityPanel } from "./SelectedIdentityPanel";
import { CatalogGrid } from "./CatalogGrid";
import FilterPanel from "./FilterPanel";
import {
  compareCatalogRecords, defaultSort, emptyEgoFilters, emptyIdentityFilters, recordMatchesEgoFilters, recordMatchesIdentityFilters,
  type SelectorMode, type SinnerFilter, type SortKey, type SortOrder,
} from "./filtering";
import "./selector-layout.css";
import savedLevelCap from "../../../../../data/identity-level-cap.json";

const identityDetailViews = [
  { mode: "skills", label: "Skill" },
  { mode: "stats", label: "Identities" },
] as const;

export type IdentityDetailMode = "min" | (typeof identityDetailViews)[number]["mode"];

const background = (url: string) => `url("${url}")`;
const selectorSurfaces = {
  "--selector-backdrop": background(selectorImageUrl("backdrop")),
  "--selector-toolbar": background(selectorImageUrl("toolbar")),
  "--selector-tab-panel": background(selectorImageUrl("tab-panel")),
  "--selector-sinner-panel": background(selectorImageUrl("sinner-panel")),
  "--selector-sinner-face": background(selectorImageUrl("sinner-face")),
  "--selector-sinner-highlight": background(selectorImageUrl("sinner-highlight")),
  "--selector-identity-hover": background(selectorImageUrl("identity-hover")),
  "--selector-equipped-panel": background(selectorImageUrl("equipped-panel")),
  "--selector-equipped-portrait": background(selectorImageUrl("equipped-portrait")),
  "--selector-filter-panel": background(selectorImageUrl("filter-panel")),
  "--selector-ego-plate": background(selectorImageUrl("ego-plate")),
  "--selector-ego-frame": background(selectorImageUrl("ego-frame")),
  "--selector-ego-highlight": background(selectorImageUrl("ego-highlight")),
  "--selector-reset": background(formationImageUrl("controls/reset-face")),
  "--selector-action-face": background(formationImageUrl("controls/toolbar-face")),
  "--selector-ego-row": background(selectorImageUrl("equipped-ego")),
  "--toolbar-button-art": background(formationImageUrl("controls/toolbar-face")),
  "--details-art": background(formationImageUrl("controls/details-face")),
  "--details-hover-art": background(formationImageUrl("controls/details-hover")),
  "--preview-text": "#ebcaa2",
} as React.CSSProperties;

export default function SelectorScreen({
  dataset, teamName, teamState, setTeamState, onBack, initialSinnerIndex, initialMode,
}: {
  dataset: Catalog;
  teamName: string;
  teamState: TeamState;
  setTeamState: React.Dispatch<React.SetStateAction<TeamState>>;
  onBack: () => void;
  initialSinnerIndex?: number;
  initialMode?: SelectorMode;
}) {
  const [sinnerFilter, setSinnerFilter] = useState<SinnerFilter>(initialSinnerIndex ?? "ALL");
  const [mode, setMode] = useState<SelectorMode>(initialMode ?? "identities");
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [details, setDetails] = useState<IdentityDetailMode>("min");
  const [showEgoCosts, setShowEgoCosts] = useState(false);
  const [sort, setSort] = useState<SortOrder>(defaultSort);
  const [identityFilters, setIdentityFilters] = useState(emptyIdentityFilters);
  const [egoFilters, setEgoFilters] = useState(emptyEgoFilters);
  const [orderedKeys, setOrderedKeys] = useState<string[]>([]);
  const filterButton = useRef<HTMLButtonElement>(null);
  const identities = mode === "identities";
  const levelCap = dataset.identityLevelCap ?? savedLevelCap;

  const selectedSinnerName = sinnerFilter === "ALL" ? null : SINNER_ORDER[sinnerFilter];
  const slot = sinnerFilter === "ALL" ? undefined : teamState.slots[sinnerFilter];
  const byIdentityKey = useMemo(() => new Map(dataset.identities.map((record) => [record.page, record])), [dataset.identities]);
  const byEgoKey = useMemo(() => new Map(dataset.egos.map((record) => [record.page, record])), [dataset.egos]);

  const teamStateRef = useRef(teamState);
  useEffect(() => {
    teamStateRef.current = teamState;
  }, [teamState]);

  useEffect(() => {
    // Equipped entries start at the front of each view. Equipping keeps scroll and ordering stable.
    const { slots } = teamStateRef.current;
    const matchesSinner = (record: IdentityRecord | EgoRecord) => !selectedSinnerName || record.sinner === selectedSinnerName;
    const equipped = (record: IdentityRecord | EgoRecord) => {
      const slot = slots[SINNER_ORDER.indexOf(record.sinner)];
      return ("rarity" in record ? slot?.identityKey : slot?.egos[record.tier]) === record.page;
    };
    const records = identities
      ? dataset.identities.filter((record) => matchesSinner(record) && recordMatchesIdentityFilters(record, identityFilters))
      : dataset.egos.filter((record) => matchesSinner(record) && recordMatchesEgoFilters(record, egoFilters));
    records.sort((a, b) => Number(equipped(b)) - Number(equipped(a))
      || compareCatalogRecords(a, b, sort, levelCap) || a.name.localeCompare(b.name));
    setOrderedKeys(records.map((record) => record.page));
  }, [identities, selectedSinnerName, dataset, identityFilters, egoFilters, sort, levelCap]);

  function clearFilters(targetMode: SelectorMode) {
    if (targetMode === "identities") setIdentityFilters(emptyIdentityFilters());
    else setEgoFilters(emptyEgoFilters());
    setSort(defaultSort);
  }

  function changeMode(nextMode: SelectorMode) {
    if (nextMode === mode) return;
    clearFilters(nextMode);
    setMode(nextMode);
  }

  function changeSort(key: SortKey) {
    setSort((previous) => ({
      key,
      direction: previous.key === key ? (previous.direction === "asc" ? "desc" : "asc") : key === "name" ? "asc" : "desc",
    }));
  }

  function closeFilters() {
    setFilterPanelOpen(false);
    filterButton.current?.focus({ preventScroll: true });
  }

  function onPickIdentity(page: string) {
    const identity = byIdentityKey.get(page);
    if (identity?.gameId === undefined) return;
    const index = SINNER_ORDER.indexOf(identity.sinner);
    setTeamState((previous) => {
      const target = previous.slots[index];
      if (!target || target.identityKey === page) return previous;
      const next = structuredClone(previous);
      next.slots[index].identityKey = page;
      return next;
    });
  }

  function onPickEgo(page: string) {
    const ego = byEgoKey.get(page);
    if (ego?.gameId === undefined) return;
    const index = SINNER_ORDER.indexOf(ego.sinner);
    const { tier } = ego;
    setTeamState((previous) => {
      const target = previous.slots[index];
      if (!target) return previous;
      const isEquipped = target.egos[tier] === page;
      if (isEquipped && tier === "ZAYIN") return previous;

      const next = structuredClone(previous);
      const nextEgos = next.slots[index].egos;
      if (isEquipped) delete nextEgos[tier];
      else nextEgos[tier] = page;
      return next;
    });
  }

  const viewLabel = identities ? "Identities" : "E.G.O.";
  const activeFilters = Object.values(identities ? identityFilters : egoFilters).reduce((n, values) => n + values.size, 0);

  return (
    <main className="selector-screen" style={selectorSurfaces} data-filters-open={filterPanelOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape" && filterPanelOpen) closeFilters();
      }}>
      <p className="selector-team-name">{teamName}</p>
      <header className="selector-toolbar">
        <div className="selector-heading">
          <button type="button" className="selector-button selector-back" title="Back" aria-label="Back" onClick={onBack}>
            <img src={selectorImageUrl("back")} alt="" />
          </button>
          <h1>{viewLabel}{selectedSinnerName && `: ${selectedSinnerName}`}</h1>
        </div>
        <div className="selector-tabs" role="group" aria-label="Catalog type">
          <button type="button" className="selector-button" aria-pressed={identities} onClick={() => changeMode("identities")}>Identities</button>
          <button type="button" className="selector-button" aria-pressed={!identities} onClick={() => changeMode("ego")}>E.G.O.</button>
        </div>
        <div className="selector-tools">
          {identities ? <DetailsSwitch mode={details} setMode={setDetails} views={identityDetailViews} context="Identity" /> : (
            <button type="button" className="selector-button selector-ego-details" aria-pressed={showEgoCosts}
              onClick={() => setShowEgoCosts((show) => !show)}>
              <img src={previewControlIconUrl("details")} alt="" />Details
            </button>
          )}
          <button ref={filterButton} type="button" className="selector-button selector-filter-toggle" title="Filters"
            aria-label={activeFilters ? `Filters, ${activeFilters} applied` : "Filters"}
            aria-controls={filterPanelOpen ? "selector-filters" : undefined} aria-expanded={filterPanelOpen}
            onClick={() => setFilterPanelOpen((open) => !open)}>
            <img src={selectorImageUrl("filter")} alt="" />
            {activeFilters > 0 && <span aria-hidden="true">{activeFilters}</span>}
          </button>
        </div>
      </header>

      <SinnerRail sinnerFilter={sinnerFilter} onSelect={setSinnerFilter} teamState={teamState} identitiesByKey={byIdentityKey} />
      <section className="selector-catalog" aria-label={`${viewLabel} catalog`}>
        {selectedSinnerName && <img className="selector-watermark" src={sinnerEmblemUrl(selectedSinnerName)} alt="" aria-hidden="true" />}
        <CatalogGrid key={`${mode}-${sinnerFilter}`} mode={mode} orderedKeys={orderedKeys} byIdentityKey={byIdentityKey}
          byEgoKey={byEgoKey} teamState={teamState} details={details} levelCap={levelCap} showEgoCosts={showEgoCosts}
          onPickIdentity={onPickIdentity} onPickEgo={onPickEgo} />
      </section>
      <aside className="selector-detail-column" aria-label="Catalog controls and equipped loadout">
        {slot && (
          <SelectedIdentityPanel slot={slot} identity={byIdentityKey.get(slot.identityKey)} egosByKey={byEgoKey} />
        )}
        {filterPanelOpen && (
          <FilterPanel mode={mode} identityFilters={identityFilters} setIdentityFilters={setIdentityFilters}
            egoFilters={egoFilters} setEgoFilters={setEgoFilters} sort={sort}
            onSort={changeSort} onClose={closeFilters} onClear={() => clearFilters(mode)} />
        )}
      </aside>
    </main>
  );
}
