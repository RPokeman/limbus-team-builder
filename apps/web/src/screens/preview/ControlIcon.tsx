import React from "react";
import { previewControlIconUrl, type PreviewControlIconName } from "../../catalog/assets";

export default function ControlIcon({ name }: { name: PreviewControlIconName }) {
  return <img className="preview-icon" src={previewControlIconUrl(name)} alt="" draggable={false} />;
}
