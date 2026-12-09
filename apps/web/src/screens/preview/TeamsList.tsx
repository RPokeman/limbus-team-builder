import React, { useEffect, useRef } from "react";
import type { StoredTeam } from "../../state/teamsStorage";

export default function TeamsList({
  teams,
  activeIndex,
  onSelect,
}: {
  teams: StoredTeam[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    function revealActiveTeam() {
      const active = list?.querySelector("button[aria-current]");
      if (!list || !active || list.clientHeight === 0) return;
      const viewport = list.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (item.top < viewport.top) list.scrollTop += item.top - viewport.top;
      else if (item.bottom > viewport.bottom) list.scrollTop += item.bottom - viewport.bottom;
    }

    revealActiveTeam();
    const observer = new ResizeObserver(revealActiveTeam);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeIndex]);

  return (
    <nav className="preview-panel preview-teams" aria-label="Saved teams">
      <h2 className="preview-panel-heading">Teams</h2>
      <div ref={listRef} className="preview-teams-list">
        {teams.map((team, index) => (
          <button
            key={index}
            type="button"
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={() => onSelect(index)}
            title={team.name}
          >
            {team.name}
          </button>
        ))}
      </div>
      <label className="preview-teams-picker">
        Teams
        <select value={activeIndex} onChange={(event) => onSelect(Number(event.target.value))}>
          {teams.map((team, index) => <option key={index} value={index}>{team.name}</option>)}
        </select>
      </label>
    </nav>
  );
}
