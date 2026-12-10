import React from "react";
import type { Catalog, TeamState } from "@limbus/core/types";
import { formationImageUrl } from "../../catalog/assets";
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

const formationBackgrounds = {
  "--roster-art": `url("${formationImageUrl("panels/roster")}")`,
  "--teams-art": `url("${formationImageUrl("panels/teams")}")`,
  "--sin-cost-art": `url("${formationImageUrl("panels/sin-cost")}")`,
  "--dialog-art": `url("${formationImageUrl("panels/code-dialog")}")`,
  "--code-field-art": `url("${formationImageUrl("panels/code-field")}")`,
  "--team-row-art": `url("${formationImageUrl("controls/team-row")}")`,
  "--team-row-selected-art": `url("${formationImageUrl("controls/team-row-selected")}")`,
  "--team-row-hover-art": `url("${formationImageUrl("controls/team-row-hover")}")`,
  "--team-name-art": `url("${formationImageUrl("controls/team-name-face")}")`,
  "--team-name-hover-art": `url("${formationImageUrl("controls/team-name-hover")}")`,
  "--toolbar-button-art": `url("${formationImageUrl("controls/toolbar-face")}")`,
  "--toolbar-reset-art": `url("${formationImageUrl("controls/reset-face")}")`,
  "--toolbar-hover-art": `url("${formationImageUrl("controls/toolbar-hover")}")`,
  "--dialog-button-art": `url("${formationImageUrl("controls/popup-face")}")`,
  "--details-art": `url("${formationImageUrl("controls/details-face")}")`,
  "--details-hover-art": `url("${formationImageUrl("controls/details-hover")}")`,
  "--catalog-button-art": `url("${formationImageUrl("controls/catalog-face")}")`,
  "--catalog-hover-art": `url("${formationImageUrl("controls/catalog-hover")}")`,
  "--card-hover-art": `url("${formationImageUrl("overlays/card-hover")}")`,
  "--ego-row-art": `url("${formationImageUrl("overlays/ego-row")}")`,
} as React.CSSProperties;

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
    <main className="team-preview" style={formationBackgrounds}>
      <div className="preview-layout">
        <TeamsList teams={teams} activeIndex={activeTeamIndex} onSelect={onSelectTeam} />

        <section className="preview-panel preview-roster" aria-label="Team loadout">
          <header className="preview-toolbar">
            <div className="preview-team-actions">
              <TeamName key={activeTeamIndex} name={teamName} onRename={setTeamName} />
              <TeamCopyPaste teamCode={teamCode} setTeamCode={setTeamCode} />
            </div>
            <div className="preview-roster-actions">
              <DetailsToggle mode={detailsMode} setMode={setDetailsMode} />
              <TeamReset onReset={onResetTeam} />
            </div>
          </header>
          <TeamPane
            dataset={dataset}
            team={teamState}
            detailsMode={detailsMode}
            onClickCard={(slotIndex) => onEnterSelector(detailsMode === "ego" ? "ego" : "identities", slotIndex)}
          />
        </section>

        <footer className="preview-attribution" aria-label="Project attribution">
          <p>Limbus Team Builder is an unofficial, fan-made project.</p>
          <p>
            Limbus Company, its game assets, trademarks, copyrights, and other intellectual property belong to Project Moon.
            All rights reserved.
          </p>
        </footer>

        <aside className="preview-tools" aria-label="Sin totals and catalogs">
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
