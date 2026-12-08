import React from "react";
import ControlIcon from "./ControlIcon";

export default function TeamReset({ onReset }: { onReset: () => void }) {
  return (
    <button
      type="button"
      className="preview-control preview-icon-button preview-reset"
      onClick={onReset}
      aria-label="Reset team"
      title="Reset team"
    >
      <ControlIcon name="reset" />
    </button>
  );
}
