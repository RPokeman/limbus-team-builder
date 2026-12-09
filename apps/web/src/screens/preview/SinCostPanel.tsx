import React, { useMemo } from "react";
import { computeSinAndCost } from "@limbus/core/team";
import { SIN_ORDER, type Catalog, type TeamState } from "@limbus/core/types";
import { sinIconUrl } from "../../catalog/assets";

export default function SinCostPanel({ dataset, team }: { dataset: Catalog; team: TeamState }) {
  const { sinTotals, costTotals } = useMemo(() => computeSinAndCost(dataset, team), [dataset, team]);
  const completeIds = useMemo(() => new Set(dataset.identities
    .filter(({ skills }) => ["skill1", "skill2", "skill3"].every((slot) => skills.some((skill) => skill.slot === slot)))
    .map(({ page }) => page)), [dataset.identities]);
  const partialGeneration = team.slots.some(({ identityKey }) => !completeIds.has(identityKey));

  return (
    <section className="preview-panel preview-resources" aria-labelledby="preview-resources-heading">
      <h2 id="preview-resources-heading" className="preview-panel-heading">Sin <span aria-hidden="true">|</span> Cost</h2>
      <table className="preview-resource-table" aria-label="Team Sin and E.G.O. cost totals">
        <thead className="preview-sr-only">
          <tr><th scope="col">Sin</th><th scope="col">Gain</th><th scope="col">Cost</th></tr>
        </thead>
        <tbody>
          {SIN_ORDER.map((sin) => (
            <tr key={sin}>
              <th scope="row"><img src={sinIconUrl(sin)} alt={sin} title={sin} /></th>
              <td>{sinTotals[sin]}</td>
              <td>{costTotals[sin]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {partialGeneration && <p className="preview-resource-note">Gain excludes missing skill data.</p>}
    </section>
  );
}
