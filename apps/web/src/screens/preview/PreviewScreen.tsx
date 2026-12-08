import React from "react";
import type { Catalog, TeamState } from "@limbus/core/types";
import type { StoredTeam } from "../../state/teamsStorage";
import DetailsToggle, { type DetailsMode } from "./DetailsToggle";
import QuickButtons from "./QuickButtons";
import SinCostPanel from "./SinCostPanel";
import TeamCopyPaste from "./TeamCopyPaste";
import TeamName from "./TeamName";
import TeamPane from "./TeamPane";
import TeamReset from "./TeamReset";
import TeamsList from "./TeamsList";
import "./preview.css";

export default function PreviewScreen({
  dataset,
  teams,
  activeTeamIndex,
  onSelectTeam,
  teamState,
  teamName,
  setTeamName,
  teamCode,
  setTeamCode,
  detailsMode,
  setDetailsMode,
  onResetTeam,
  onEnterSelector,
}: {
  dataset: Catalog;
  teams: StoredTeam[];
  activeTeamIndex: number;
  onSelectTeam: (index: number) => void;
  teamState: TeamState;
  teamName: string;
  setTeamName: (name: string) => void;
  teamCode: string;
  setTeamCode: (code: string) => void;
  detailsMode: DetailsMode;
  setDetailsMode: (mode: DetailsMode) => void;
  onResetTeam: () => void;
  onEnterSelector: (mode?: "identities" | "ego", sinnerIndex?: number) => void;
}) {
  return (
    <main className="team-preview">
      <div className="preview-layout">
        <TeamsList teams={teams} activeIndex={activeTeamIndex} onSelect={onSelectTeam} />

        <section className="preview-panel preview-roster" aria-label="Team loadout">
          <header className="preview-toolbar">
            <div className="preview-team-actions">
              <TeamName key={activeTeamIndex} name={teamName} onRename={setTeamName} />
              <TeamCopyPaste teamCode={teamCode} setTeamCode={setTeamCode} />
              <TeamReset onReset={onResetTeam} />
            </div>
            <DetailsToggle mode={detailsMode} setMode={setDetailsMode} />
          </header>
          <TeamPane
            dataset={dataset}
            team={teamState}
            detailsMode={detailsMode}
            onClickCard={(slotIndex) => onEnterSelector(detailsMode === "ego" ? "ego" : "identities", slotIndex)}
          />
        </section>

        <aside className="preview-sidebar" aria-label="Resources and catalogs">
          <SinCostPanel dataset={dataset} team={teamState} />
          <QuickButtons
            onAllIdentities={() => onEnterSelector("identities")}
            onAllEgos={() => onEnterSelector("ego")}
          />
        </aside>
      </div>
    </main>
  );
}
