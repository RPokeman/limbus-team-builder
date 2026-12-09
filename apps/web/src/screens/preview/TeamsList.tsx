import React, { useCallback, useEffect, useRef, useState } from "react";
import { formationImageUrl } from "../../catalog/assets";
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
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const updateScrollArrows = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setCanScrollUp(list.scrollTop > 1);
    setCanScrollDown(list.scrollTop + list.clientHeight < list.scrollHeight - 1);
  }, []);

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
      updateScrollArrows();
    }

    revealActiveTeam();
    const observer = new ResizeObserver(revealActiveTeam);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeIndex, updateScrollArrows]);

  function scrollTeams(direction: -1 | 1) {
    const list = listRef.current;
    if (list) list.scrollBy(0, direction * list.clientHeight * 0.85);
  }

  return (
    <nav className="preview-panel preview-teams" aria-label="Saved teams">
      <h2 className="preview-panel-heading">Teams</h2>
      <div ref={listRef} className="preview-teams-list" onScroll={updateScrollArrows}>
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
      <button
        className="preview-teams-scroll preview-teams-scroll--up"
        type="button"
        aria-label="Scroll saved teams up"
        disabled={!canScrollUp}
        onClick={() => scrollTeams(-1)}
      >
        <img src={formationImageUrl("controls/scroll-arrow")} alt="" />
      </button>
      <button
        className="preview-teams-scroll preview-teams-scroll--down"
        type="button"
        aria-label="Scroll saved teams down"
        disabled={!canScrollDown}
        onClick={() => scrollTeams(1)}
      >
        <img src={formationImageUrl("controls/scroll-arrow")} alt="" />
      </button>
      <label className="preview-teams-picker">
        Teams
        <select value={activeIndex} onChange={(event) => onSelect(Number(event.target.value))}>
          {teams.map((team, index) => <option key={index} value={index}>{team.name}</option>)}
        </select>
      </label>
    </nav>
  );
}
