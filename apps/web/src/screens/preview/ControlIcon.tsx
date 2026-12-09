import React from "react";
import { previewControlIconUrl, type PreviewControlIconName } from "../../catalog/assets";

export default function ControlIcon({ name, tint = false }: { name: PreviewControlIconName; tint?: boolean }) {
  const url = previewControlIconUrl(name);
  if (tint) {
    return <span className="preview-icon preview-icon--tinted" style={{ maskImage: `url("${url}")` }} aria-hidden="true" />;
  }
  return <img className="preview-icon" src={url} alt="" draggable={false} />;
}
