import { decodeOuterTeamCode, encodeOuterTeamCode } from "./teamcode/compression.ts";
import { TEAM_PAYLOAD_BYTES, readBits, writeBits } from "./teamcode/payload.ts";
import { EGO_TIER_ORDER, SINNER_ORDER, type Catalog, type EgoTier, type TeamState } from "./types.ts";

export { decodeOuterTeamCode, encodeOuterTeamCode } from "./teamcode/compression.ts";

const ITEM_BITS = 7;
const SLOT_TYPE_BITS = 4;
const SLOT_BITS = ITEM_BITS * (1 + EGO_TIER_ORDER.length) + SLOT_TYPE_BITS;

export function decodeTeamStateFromOuterCodeSafe(code: string, catalog: Catalog): TeamState | null {
  try {
    const payload = decodeOuterTeamCode(code);
    const identities = new Map(catalog.identities.map((record) => [record.gameId, record]));
    const egosById = new Map(catalog.egos.map((record) => [record.gameId, record]));
    const slots = SINNER_ORDER.map((sinner, index) => {
      const start = 1 + index * SLOT_BITS;
      const sinnerOffset = (index + 1) * 100;
      const identity = identities.get(10000 + sinnerOffset + readBits(payload, start, ITEM_BITS));
      const slotType = readBits(payload, start + ITEM_BITS, SLOT_TYPE_BITS);
      const egos: Partial<Record<EgoTier, string>> = {};
      EGO_TIER_ORDER.forEach((tier, tierIndex) => {
        const offset = start + ITEM_BITS + SLOT_TYPE_BITS + tierIndex * ITEM_BITS;
        const ego = egosById.get(20000 + sinnerOffset + readBits(payload, offset, ITEM_BITS));
        if (ego?.sinner === sinner && ego.tier === tier) egos[tier] = ego.page;
      });
      return { identityKey: identity?.sinner === sinner ? identity.page : "", egos, slotType };
    });
    return { slots, headerBit: readBits(payload, 0, 1) };
  } catch {
    return null;
  }
}

export function encodeTeamStateToPayload(team: TeamState, catalog: Catalog): Uint8Array {
  const payload = new Uint8Array(TEAM_PAYLOAD_BYTES);
  const identities = new Map(catalog.identities.map((record) => [record.page, record]));
  const egosByPage = new Map(catalog.egos.map((record) => [record.page, record]));
  writeBits(payload, 0, 1, team.headerBit ?? 0);

  SINNER_ORDER.forEach((sinner, index) => {
    const start = 1 + index * SLOT_BITS;
    const sinnerOffset = (index + 1) * 100;
    const slot = team.slots[index];
    const identity = identities.get(slot?.identityKey);
    const identityValue = identity?.sinner === sinner && identity.gameId !== undefined
      ? identity.gameId - (10000 + sinnerOffset)
      : 0;
    writeBits(payload, start, ITEM_BITS, identityValue);
    writeBits(payload, start + ITEM_BITS, SLOT_TYPE_BITS, slot?.slotType ?? 0);

    EGO_TIER_ORDER.forEach((tier, tierIndex) => {
      const offset = start + ITEM_BITS + SLOT_TYPE_BITS + tierIndex * ITEM_BITS;
      const page = slot?.egos[tier];
      const ego = page ? egosByPage.get(page) : undefined;
      const value = ego?.sinner === sinner && ego.tier === tier && ego.gameId !== undefined
        ? ego.gameId - (20000 + sinnerOffset)
        : 0;
      writeBits(payload, offset, ITEM_BITS, value);
    });
  });

  return payload;
}

export function encodeTeamStateToOuterCode(team: TeamState, catalog: Catalog): string {
  return encodeOuterTeamCode(encodeTeamStateToPayload(team, catalog));
}
