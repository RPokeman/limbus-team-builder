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
      <button type="button" className="preview-control" onClick={() => setOpen(true)}>
        <ControlIcon name="copy" />
        <span>Team Code</span>
      </button>
      {open && <TeamCodeModal teamCode={teamCode} setTeamCode={setTeamCode} onClose={() => setOpen(false)} />}
    </>
  );
}
