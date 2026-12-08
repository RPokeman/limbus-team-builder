import React, { useEffect, useMemo, useState } from "react";

import { DEFAULT_RESET_TEAM_CODE } from "@limbus/core/baseline";
import { normalizeTeamState } from "@limbus/core/team";
import { decodeTeamStateFromOuterCodeSafe, encodeTeamStateToOuterCode } from "@limbus/core/teamcode";
import type { Catalog, TeamState } from "@limbus/core/types";

import { setPortraits } from "../catalog/assets";
import { loadDataset } from "../catalog/dataset";
import type { DetailsMode } from "../screens/preview/DetailsToggle";
import PreviewScreen from "../screens/preview/PreviewScreen";
import SelectorScreen from "../screens/selector/SelectorScreen";
import {
  DEFAULT_TEAMS_COUNT,
  createDefaultTeams,
  loadTeamsFromStorage,
  saveTeamsToStorage,
  type StoredTeam,
} from "../state/teamsStorage";
import GameViewport from "./GameViewport";

type SelectorOptions = { mode?: "identities" | "ego"; sinnerIndex?: number };

function getTeamState(code: string, catalog: Catalog): TeamState {
  return normalizeTeamState(decodeTeamStateFromOuterCodeSafe(code, catalog), catalog);
}

export default function App(): JSX.Element {
  const [dataset, setDataset] = useState<Catalog | null>(null);
  const [datasetError, setDatasetError] = useState<string | null>(null);
  const [teams, setTeams] = useState(() => {
    const defaults = createDefaultTeams(DEFAULT_TEAMS_COUNT, DEFAULT_RESET_TEAM_CODE);
    const saved = loadTeamsFromStorage();
    return saved ? [...saved, ...defaults.slice(saved.length)] : defaults;
  });
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [detailsMode, setDetailsMode] = useState<DetailsMode>("min");
  const [selector, setSelector] = useState<SelectorOptions | null>(null);
  const activeTeam = teams[activeTeamIndex];

  const teamState = useMemo(
    () => dataset ? getTeamState(activeTeam.code, dataset) : null,
    [activeTeam.code, dataset],
  );

  useEffect(() => {
    saveTeamsToStorage(teams);
  }, [teams]);

  useEffect(() => {
    let cancelled = false;
    loadDataset().then((catalog) => {
      if (cancelled) return;
      setPortraits(catalog);
      setDataset(catalog);
    }).catch((error: unknown) => {
      if (!cancelled) setDatasetError(error instanceof Error ? error.message : String(error));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function updateActiveTeam(patch: Partial<StoredTeam>) {
    setTeams((current) => current.map((team, index) =>
      index === activeTeamIndex ? { ...team, ...patch } : team,
    ));
  }

  const setTeamStateAndSync: React.Dispatch<React.SetStateAction<TeamState>> = (updater) => {
    if (!dataset) return;

    setTeams((current) => current.map((team, index) => {
      if (index !== activeTeamIndex) return team;
      const previous = getTeamState(team.code, dataset);
      const next = typeof updater === "function" ? updater(previous) : updater;
      if (previous === next) return team;
      const code = encodeTeamStateToOuterCode(normalizeTeamState(next, dataset), dataset);
      return { ...team, code };
    }));
  };

  function loadTeamCode(code: string) {
    if (!dataset) return;
    updateActiveTeam({ code: encodeTeamStateToOuterCode(getTeamState(code, dataset), dataset) });
  }

  if (!dataset || !teamState || datasetError) {
    return (
      <GameViewport>
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "grid",
            placeItems: "center",
            color: "white",
            fontFamily: "system-ui, sans-serif",
            background: "#0b0b0d",
          }}
        >
          {datasetError ? `Dataset error: ${datasetError}` : "Loading dataset..."}
        </div>
      </GameViewport>
    );
  }

  if (selector) {
    return (
      <GameViewport>
        <SelectorScreen
          dataset={dataset}
          teamState={teamState}
          setTeamState={setTeamStateAndSync}
          onBack={() => setSelector(null)}
          initialSinnerIndex={selector.sinnerIndex}
          initialMode={selector.mode}
        />
      </GameViewport>
    );
  }

  return (
    <PreviewScreen
      dataset={dataset}
      teams={teams}
      activeTeamIndex={activeTeamIndex}
      onSelectTeam={setActiveTeamIndex}
      teamState={teamState}
      teamName={activeTeam.name}
      setTeamName={(name) => updateActiveTeam({ name })}
      teamCode={activeTeam.code}
      setTeamCode={loadTeamCode}
      onResetTeam={() => updateActiveTeam({
        name: `TEAMS #${activeTeamIndex + 1}`,
        code: DEFAULT_RESET_TEAM_CODE,
      })}
      onEnterSelector={(mode, sinnerIndex) => setSelector({ mode, sinnerIndex })}
      detailsMode={detailsMode}
      setDetailsMode={setDetailsMode}
    />
  );
}
