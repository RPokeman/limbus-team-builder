import React from "react";

const views = [
  { mode: "min", label: "Roster" },
  { mode: "skills", label: "Skills" },
  { mode: "ego", label: "E.G.O." },
] as const;

export type DetailsMode = (typeof views)[number]["mode"];

export default function DetailsToggle({
  mode,
  setMode,
}: {
  mode: DetailsMode;
  setMode: (mode: DetailsMode) => void;
}) {
  return (
    <div className="preview-view-switch" role="group" aria-label="Roster view">
      {views.map((view) => (
        <button
          key={view.mode}
          type="button"
          aria-pressed={mode === view.mode}
          onClick={() => setMode(view.mode)}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}
