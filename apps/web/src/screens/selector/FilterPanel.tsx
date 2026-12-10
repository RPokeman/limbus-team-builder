import React from "react";
import { EGO_TIER_ORDER } from "@limbus/core/types";
import { previewControlIconUrl, rarityMarkUrl } from "../../catalog/assets";
import {
  AFFINITIES, ATTACK_TYPES, ID_RARITIES, KEYWORDS, toggleInSet,
  type EgoFilterState, type IdentityFilterState, type SelectorMode, type SortKey, type SortOrder,
} from "./filtering";

type SortOption = { key: SortKey; label: string; description?: string };

const identitySorts: SortOption[] = [
  { key: "rank", label: "Rarity" }, { key: "name", label: "Name" },
  { key: "speed", label: "Speed", description: "Compare maximum speed, then minimum speed, at full Uptie" },
  { key: "defense", label: "Def. Lv.", description: "Compare defense levels at a shared level" },
  { key: "hp", label: "HP", description: "Compare HP at the current level cap" },
  { key: "slash", label: "Slash Res." }, { key: "pierce", label: "Pierce Res." }, { key: "blunt", label: "Blunt Res." },
];

function FilterGroup<T extends string | number>({ label, options, selected, onChange }: {
  label: string;
  options: readonly { label: string; value: T; icon?: string }[];
  selected: Set<T>;
  onChange: (next: Set<T>) => void;
}) {
  return (
    <section className="selector-filter-group" aria-label={label}>
      <h3>{label}</h3>
      <div className="selector-filter-options">
        {options.map(({ label, value, icon }) => (
          <button key={value} type="button" className="selector-button" aria-pressed={selected.has(value)}
            onClick={() => onChange(toggleInSet(selected, value))}>
            {icon ? <img src={icon} alt={label} /> : label}
          </button>
        ))}
      </div>
    </section>
  );
}

const rarities = ID_RARITIES.map((rarity) => ({ ...rarity, icon: rarityMarkUrl(rarity.value) }));
const tiers = EGO_TIER_ORDER.map((tier) => ({ label: tier, value: tier }));

export default function FilterPanel({
  mode, identityFilters, setIdentityFilters, egoFilters, setEgoFilters, sort, onSort, onClear, onClose,
}: {
  mode: SelectorMode;
  identityFilters: IdentityFilterState;
  setIdentityFilters: React.Dispatch<React.SetStateAction<IdentityFilterState>>;
  egoFilters: EgoFilterState;
  setEgoFilters: React.Dispatch<React.SetStateAction<EgoFilterState>>;
  sort: SortOrder;
  onSort: (key: SortKey) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const identities = mode === "identities";
  const filters = identities ? identityFilters : egoFilters;
  const sorts: readonly SortOption[] = identities ? identitySorts : [{ key: "rank", label: "Tier" }, identitySorts[1]];

  return (
    <section id="selector-filters" className="selector-filter-panel" aria-label="Sort and filter catalog">
      <div className="selector-filter-heading">
        <h2>Sort &amp; Filter</h2>
        <button type="button" className="selector-button selector-close-filter" title="Close filters"
          aria-label="Close filters" onClick={onClose}>×</button>
      </div>
      <div className="selector-filter-scroll">
        <section className="selector-filter-group selector-sort" aria-label="Sort By">
          <h3>Sort By</h3>
          <div className="selector-filter-options">
            {sorts.map(({ key, label, description }) => (
              <button key={key} type="button" className="selector-button" aria-pressed={sort.key === key}
                aria-label={label + (sort.key === key ? (sort.direction === "asc" ? ", ascending" : ", descending") : "")}
                title={description} onClick={() => onSort(key)}>
                {label}
                {sort.key === key && <span className="selector-sort-arrow" data-direction={sort.direction} aria-hidden="true">▼</span>}
              </button>
            ))}
          </div>
        </section>
        {identities ? (
          <FilterGroup label="Rarity" options={rarities} selected={identityFilters.rarity}
            onChange={(rarity) => setIdentityFilters((prev) => ({ ...prev, rarity }))} />
        ) : (
          <FilterGroup label="Tier" options={tiers} selected={egoFilters.tier}
            onChange={(tier) => setEgoFilters((prev) => ({ ...prev, tier }))} />
        )}
        <FilterGroup label={identities ? "Skill Attack Type" : "E.G.O. Attack Type"} options={ATTACK_TYPES} selected={filters.attackType}
          onChange={(attackType) => {
            if (identities) setIdentityFilters((prev) => ({ ...prev, attackType }));
            else setEgoFilters((prev) => ({ ...prev, attackType }));
          }} />
        <FilterGroup label={identities ? "Skill Affinity" : "E.G.O. Affinity"} options={AFFINITIES} selected={filters.affinity}
          onChange={(affinity) => {
            if (identities) setIdentityFilters((prev) => ({ ...prev, affinity }));
            else setEgoFilters((prev) => ({ ...prev, affinity }));
          }} />
        <FilterGroup label="Keyword" options={KEYWORDS} selected={filters.keyword}
          onChange={(keyword) => {
            if (identities) setIdentityFilters((prev) => ({ ...prev, keyword }));
            else setEgoFilters((prev) => ({ ...prev, keyword }));
          }} />
      </div>
      <div className="selector-filter-actions">
        <button type="button" className="selector-button selector-reset" title="Clear filters" aria-label="Clear filters" onClick={onClear}>
          <img src={previewControlIconUrl("reset")} alt="" />
        </button>
      </div>
    </section>
  );
}
