import React, { useRef, useState } from "react";
import ControlIcon from "./ControlIcon";

export default function TeamName({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const renameButton = useRef<HTMLButtonElement>(null);

  function finish() {
    setEditing(false);
    requestAnimationFrame(() => renameButton.current?.focus());
  }

  if (editing) {
    return (
      <form
        className="preview-team-name"
        onSubmit={(event) => {
          event.preventDefault();
          onRename(draft.trim() || name);
          finish();
        }}
      >
        <input
          aria-label="Team name"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Escape") finish(); }}
          autoFocus
        />
        <button type="submit" className="preview-control">Save</button>
      </form>
    );
  }

  return (
    <div className="preview-team-name">
      <h1 title={name}>{name}</h1>
      <button
        ref={renameButton}
        type="button"
        className="preview-control preview-icon-button"
        onClick={() => {
          setDraft(name);
          setEditing(true);
        }}
        aria-label="Rename team"
        title="Rename team"
      >
        <ControlIcon name="rename" />
      </button>
    </div>
  );
}
