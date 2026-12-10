import React, { useId, useRef } from "react";
import ControlIcon from "./ControlIcon";

const views = [
  { mode: "skills", label: "Skills" },
  { mode: "ego", label: "E.G.O." },
] as const;

export type DetailsMode = "min" | (typeof views)[number]["mode"];

export default function DetailsToggle({
  mode,
  setMode,
}: {
  mode: DetailsMode;
  setMode: (mode: DetailsMode) => void;
}) {
  return <DetailsSwitch mode={mode} setMode={setMode} views={views} context="roster" />;
}

export function DetailsSwitch<Mode extends string>({
  mode,
  setMode,
  views,
  context,
}: {
  mode: Mode | "min";
  setMode: (mode: Mode | "min") => void;
  views: readonly [{ mode: Mode; label: string }, ...{ mode: Mode; label: string }[]];
  context: string;
}) {
  const optionsId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const expanded = mode !== "min";

  return (
    <div
      className="preview-view-switch"
      data-expanded={expanded}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !expanded) return;
        setMode("min");
        toggle.current?.focus();
      }}
    >
      <button
        ref={toggle}
        className="preview-control preview-details-toggle"
        type="button"
        aria-label={expanded ? `Close ${context} details` : "Details"}
        aria-controls={optionsId}
        aria-expanded={expanded}
        onClick={() => setMode(expanded ? "min" : views[0].mode)}
      >
        <ControlIcon name="details" tint />
        <span className="preview-details-label">Details</span>
      </button>
      <div className="preview-details-reveal" aria-hidden={!expanded} id={optionsId}>
        <div className="preview-details-options" role="group" aria-label={`${context} detail view`}>
          {views.map((view) => (
            <button
              key={view.mode}
              className="preview-control"
              type="button"
              disabled={!expanded}
              aria-pressed={mode === view.mode}
              onClick={() => setMode(view.mode)}
            >
              {view.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
