import React from "react";

type IconName = "rename" | "copy" | "reset" | "identity" | "ego";

export default function ControlIcon({ name }: { name: IconName }) {
  return <span className={`preview-icon preview-icon--${name}`} aria-hidden="true" />;
}
