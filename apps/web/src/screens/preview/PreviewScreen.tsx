import React from "react";

import type { Catalog, TeamState } from "@limbus/core/types";

import TeamsList from "./TeamsList";
import TeamName from "./TeamName";
import TeamCopyPaste from "./TeamCopyPaste";
import DetailsToggle from "./DetailsToggle";
import TeamReset from "./TeamReset";
import TeamPane from "./TeamPane";
import SinCostPanel from "./SinCostPanel";
import QuickButtons from "./QuickButtons";

import type { StoredTeam } from "../../state/teamsStorage";

export default function PreviewScreen(props: {
  dataset: Catalog;
  teams: StoredTeam[];
  activeTeamIndex: number;
  onSelectTeam: (idx: number) => void;

  teamState: TeamState;

  teamName: string;
  setTeamName: (name: string) => void;

  teamCode: string;
  setTeamCode: (code: string) => void;

  detailsMode: "min" | "skills" | "ego";
  setDetailsMode: (m: "min" | "skills" | "ego") => void;

  onResetTeam: () => void;

  onEnterSelector: (initialMode?: "identities" | "ego", initialSinnerIndex?: number) => void;

}) {
  const {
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
  } = props;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0b0b0d",
        color: "#eee",
        display: "grid",
        gridTemplateColumns: "260px minmax(0, 1fr) 300px",
        gap: 12,
        padding: 12,
        boxSizing: "border-box",
        minHeight: 0,
      }}
    >
      <TeamsList teams={teams} activeIndex={activeTeamIndex} onSelect={onSelectTeam} />

      <div
        style={{
          border: "1px solid #1e1e22",
          borderRadius: 10,
          overflow: "hidden",
          background: "#0f0f13",
          display: "grid",
          gridTemplateRows: "54px 1fr",
          minHeight: 0,
          minWidth: 0,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto auto auto",
            gap: 10,
            alignItems: "center",
            padding: "10px 12px",
            borderBottom: "1px solid #1e1e22",
            background: "linear-gradient(180deg, #17171d, #121218)",
          }}
        >
          <TeamName name={teamName} onRename={setTeamName} />

          <DetailsToggle mode={detailsMode} setMode={setDetailsMode} />

          <TeamCopyPaste teamCode={teamCode} setTeamCode={setTeamCode} />

          <TeamReset onReset={onResetTeam} />
        </div>

        <div className="hide-scrollbar" style={{ padding: 12, minHeight: 0, minWidth: 0, overflow: "auto" }}>
          <TeamPane
            identities={dataset.identities}
            team={teamState}
            detailsMode={detailsMode}
            onClickCard={(slotIndex) => onEnterSelector("identities", slotIndex)}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateRows: "auto 1fr auto", gap: 10, minHeight: 0 }}>
        <SinCostPanel dataset={dataset} team={teamState} />
        <div />
        <QuickButtons
          onAllIdentities={() => onEnterSelector("identities")}
          onAllEgos={() => onEnterSelector("ego")}
        />
      </div>
    </div>
  );
}
