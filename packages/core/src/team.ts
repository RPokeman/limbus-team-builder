import {
  SINNER_ORDER,
  SIN_ORDER,
  type Catalog,
  type EgoRecord,
  type IdentityRecord,
  type Sin,
  type SinnerId,
  type TeamState,
} from "./types.ts";

function indexBaseIdentities(catalog: Catalog): Partial<Record<SinnerId, string>> {
  const bySinner: Partial<Record<SinnerId, string>> = {};
  for (const identity of catalog.identities) {
    if (identity.gameId !== undefined && identity.gameId % 100 === 1) bySinner[identity.sinner] = identity.page;
  }
  return bySinner;
}

function indexDefaultZayin(catalog: Catalog): Partial<Record<SinnerId, string>> {
  const bySinner: Partial<Record<SinnerId, string>> = {};
  for (const ego of catalog.egos) {
    if (ego.gameId !== undefined && ego.gameId % 100 === 1 && ego.tier === "ZAYIN") bySinner[ego.sinner] = ego.page;
  }
  return bySinner;
}

/**
 * Enforces:
 * - 12 slots in SINNER_ORDER
 * - identityKey falls back to the base identity when available
 * - ZAYIN always filled when possible (falls back to default ZAYIN)
 */
export function normalizeTeamState(team: TeamState | null | undefined, catalog: Catalog): TeamState {
  const baseIdentities = indexBaseIdentities(catalog);
  const defaultZayin = indexDefaultZayin(catalog);

  const sourceSlots = team?.slots ?? [];

  const slots = SINNER_ORDER.map((sinner, i) => {
    const cur = sourceSlots[i] ?? { identityKey: "", egos: {} };

    const identityKey = cur.identityKey || baseIdentities[sinner] || "";

    const egos = { ...(cur.egos ?? {}) };
    const defaultEgo = defaultZayin[sinner];
    if (!egos.ZAYIN && defaultEgo) egos.ZAYIN = defaultEgo;

    return { ...cur, identityKey, egos };
  });

  return { ...team, slots };
}

function emptyTotals(): Record<Sin, number> {
  return Object.fromEntries(SIN_ORDER.map((s) => [s, 0])) as Record<Sin, number>;
}

export function computeSinAndCost(dataset: Catalog, team: TeamState): {
  sinTotals: Record<Sin, number>;
  costTotals: Record<Sin, number>;
} {
  const sinTotals = emptyTotals();
  const costTotals = emptyTotals();

  const idsByPage = new Map<string, IdentityRecord>();
  for (const id of dataset.identities) idsByPage.set(id.page, id);

  const egosByPage = new Map<string, EgoRecord>();
  for (const e of dataset.egos) egosByPage.set(e.page, e);

  for (let i = 0; i < SINNER_ORDER.length; i++) {
    const slot = team.slots[i];
    if (!slot) continue;

    // SIN generation from identity skills:
    // 3x skill1, 2x skill2, 1x skill3 (ignore defense)
    const ident = slot.identityKey ? idsByPage.get(slot.identityKey) : undefined;
    if (ident) {
      const s1 = ident.skills.find((x) => x.slot === "skill1")?.sin;
      const s2 = ident.skills.find((x) => x.slot === "skill2")?.sin;
      const s3 = ident.skills.find((x) => x.slot === "skill3")?.sin;

      if (s1) sinTotals[s1] += 3;
      if (s2) sinTotals[s2] += 2;
      if (s3) sinTotals[s3] += 1;
    }

    // EGO costs from equipped egos
    for (const egoKey of Object.values(slot.egos ?? {})) {
      if (!egoKey) continue;
      const ego = egosByPage.get(egoKey);
      if (!ego?.cost) continue;
      for (const sin of SIN_ORDER) costTotals[sin] += ego.cost[sin] ?? 0;
    }
  }

  return { sinTotals, costTotals };
}
