import React from "react";
import ControlIcon from "./ControlIcon";

export default function QuickButtons({
  onAllIdentities,
  onAllEgos,
}: {
  onAllIdentities: () => void;
  onAllEgos: () => void;
}) {
  return (
    <div className="preview-catalog-actions" role="group" aria-label="Browse catalog">
      <button type="button" className="preview-control" onClick={onAllIdentities}>
        <ControlIcon name="identity" />
        All Identities
      </button>
      <button type="button" className="preview-control" onClick={onAllEgos}>
        <ControlIcon name="ego" />
        All E.G.O.
      </button>
    </div>
  );
}
