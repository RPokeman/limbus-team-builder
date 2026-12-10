import React from "react";
import type { IdentityStats } from "@limbus/core/types";
import { selectorImageUrl } from "../../catalog/assets";
import { identityHp } from "./filtering";

const damageTypes = ["slash", "pierce", "blunt"] as const;
const resistanceLabels: Record<number, string> = { 0.5: "Ineff.", 0.75: "Endured", 1: "Normal", 1.5: "Weak", 2: "Fatal" };

export function IdentityStatsOverlay({ stats, level, id }: { stats?: IdentityStats; level: number; id: string }) {
  if (!stats || !Number.isFinite(stats.hpGrowth)) {
    return <span className="selector-stats-unavailable" id={id}>Stats unavailable</span>;
  }

  const attributes = [
    { icon: "hp", label: "HP", value: identityHp(stats, level) },
    { icon: "speed", label: "Speed", value: stats.speed.join("-") },
    { icon: "defense", label: "Defense Level", value: level + stats.defenseLevelModifier },
  ];

  return (
    <span className="selector-stats" id={id}>
      <span className="preview-sr-only">Level {level}.</span>
      <span className="selector-stat-attributes">
        {attributes.map(({ icon, label, value }) => (
          <span className="selector-stat-attribute" key={icon} title={label}>
            <img src={selectorImageUrl(`stats/${icon}`)} alt={label} draggable={false} />
            <span>{value}</span>
          </span>
        ))}
      </span>
      <span className="selector-stat-resistances">
        {damageTypes.map((type) => {
          const multiplier = stats.resistances[type];
          return (
            <span className="selector-stat-resistance" key={type}
              data-effect={multiplier < 1 ? "reduced" : multiplier > 1 ? "increased" : "normal"}>
              <img src={selectorImageUrl(`stats/${type}`)} alt={`${type} resistance`} draggable={false} />
              <span>{resistanceLabels[multiplier] ?? "—"}</span>
              <span>[x{multiplier}]</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
