import React, { useState } from "react";
import ControlIcon from "./ControlIcon";
import TeamCodeModal from "./TeamCodeModal";

export default function TeamCopyPaste({
  teamCode,
  setTeamCode,
}: {
  teamCode: string;
  setTeamCode: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="preview-control preview-team-code"
        aria-label="Team Code"
        title="Team Code"
        onClick={() => setOpen(true)}
      >
        <ControlIcon name="copy" tint />
      </button>
      {open && <TeamCodeModal teamCode={teamCode} setTeamCode={setTeamCode} onClose={() => setOpen(false)} />}
    </>
  );
}
