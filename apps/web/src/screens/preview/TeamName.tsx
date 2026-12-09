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
        className="preview-team-name preview-team-name--editing"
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
    <h1 className="preview-team-name" aria-label={name}>
      <button
        ref={renameButton}
        type="button"
        className="preview-control preview-rename"
        onClick={() => {
          setDraft(name);
          setEditing(true);
        }}
        aria-label="Rename team"
        title="Rename team"
      >
        <span className="preview-team-name-label" title={name}>{name}</span>
        <ControlIcon name="rename" tint />
      </button>
    </h1>
  );
}
