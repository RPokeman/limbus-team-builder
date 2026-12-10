import React, { useEffect, useId, useRef, useState } from "react";
import ControlIcon from "./ControlIcon";

export default function TeamCodeModal({
  teamCode,
  setTeamCode,
  onClose,
}: {
  teamCode: string;
  setTeamCode: (code: string) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const codeField = useRef<HTMLTextAreaElement>(null);
  const headingId = useId();
  const [draft, setDraft] = useState(teamCode);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(teamCode);
      setStatus("Team code copied.");
    } catch {
      if (draft === teamCode) {
        codeField.current?.focus();
        codeField.current?.select();
        setStatus("Use your browser’s Copy command.");
      } else {
        setStatus("The browser denied clipboard access.");
      }
    }
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setDraft(text.trim());
      setStatus(text ? "Team code pasted." : "The clipboard is empty.");
    } catch {
      codeField.current?.focus();
      setStatus("Paste the team code into the text field directly.");
    }
  }

  return (
    <dialog
      ref={dialog}
      className="preview-dialog"
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="preview-dialog-body">
        <header>
          <h2 id={headingId}>Team Code</h2>
          <button type="button" className="preview-control" onClick={onClose}>Close</button>
        </header>
        <textarea
          ref={codeField}
          aria-label="Team code"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          spellCheck={false}
        />
        <div className="preview-dialog-actions">
          <button type="button" className="preview-control" onClick={copy}>
            <ControlIcon name="copy" tint /> Copy
          </button>
          <button type="button" className="preview-control" onClick={paste}>Paste</button>
          <button type="button" className="preview-control preview-primary" onClick={() => {
            setTeamCode(draft.trim());
            onClose();
          }}>
            Load Team Code
          </button>
        </div>
        {status && <p role="status">{status}</p>}
      </div>
    </dialog>
  );
}
