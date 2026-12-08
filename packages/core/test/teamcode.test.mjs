import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_RESET_TEAM_CODE } from "@limbus/core/baseline";
import { normalizeTeamState } from "@limbus/core/team";
import {
  decodeOuterTeamCode,
  decodeTeamStateFromOuterCodeSafe,
  encodeTeamStateToOuterCode,
} from "@limbus/core/teamcode";
import { SINNER_ORDER } from "@limbus/core/types";

// This full loadout was imported into the game to verify the packing and ID mapping.
const fullCode =
  "H4sIAAAAAAAACg3IMQ6DMBBFwZNRvF0beQtAXyhCrlNsqCgozPHDlGOQTyQr3swHt6mrvek59KXgc/0NPqY4goqfys7CXouJbqHtbRXGlTT2Ui1JtMQMTNMfuH5RXmAAAAA=";
const idsBySinner = [
  [10104, 20101, 20103, 20109, 20108],
  [10213, 20201, 20207, 20202, 20211],
  [10311, 20310, 20306, 20308, 20307],
  [10402, 20405, 20403, 20402, 20407],
  [10503, 20501, 20505, 20509, 20507],
  [10605, 20610, 20602, 20611, 20608],
  [10716, 20705, 20709, 20704, 20706],
  [10812, 20809, 20804, 20806, 20805],
  [10906, 20909, 20904, 20907, 20908],
  [11017, 21006, 21003, 21005, 21008],
  [11107, 21109, 21103, 21108, 21106],
  [11208, 21202, 21203, 21204, 21205],
];
const tiers = ["ZAYIN", "TETH", "HE", "WAW", "ALEPH"];
const catalog = { identities: [], egos: [] };
const slots = idsBySinner.map(([identity, ...egos], index) => {
  const sinner = SINNER_ORDER[index];
  catalog.identities.push({ gameId: identity, page: String(identity), sinner });
  const baseIdentity = 10101 + index * 100;
  catalog.identities.push({ gameId: baseIdentity, page: String(baseIdentity), sinner });
  egos.forEach((gameId, i) => catalog.egos.push({ gameId, page: String(gameId), tier: tiers[i], sinner }));
  const baseEgo = 20101 + index * 100;
  if (egos[0] !== baseEgo) {
    catalog.egos.push({ gameId: baseEgo, page: String(baseEgo), tier: "ZAYIN", sinner });
  }
  return {
    identityKey: String(identity),
    egos: Object.fromEntries(egos.map((gameId, i) => [tiers[i], String(gameId)])),
    slotType: 0,
  };
});

test("decodes and regenerates the complete in-game loadout byte for byte", () => {
  assert.deepEqual(decodeTeamStateFromOuterCodeSafe(fullCode, catalog), { slots, headerBit: 0 });
  assert.equal(encodeTeamStateToOuterCode({ slots }, catalog), fullCode);
});

test("an undecodable code normalizes to the game's default loadout", () => {
  const decoded = decodeTeamStateFromOuterCodeSafe("plain text", catalog);
  assert.equal(decoded, null);
  const defaults = normalizeTeamState(decoded, catalog);
  assert.equal(encodeTeamStateToOuterCode(defaults, catalog), DEFAULT_RESET_TEAM_CODE);
});

test("supports all five tiers, preserves slot fields and clears removed E.G.O", () => {
  const withAleph = {
    ...catalog,
    egos: [...catalog.egos, { gameId: 21219, page: "aleph", tier: "ALEPH", sinner: "Gregor" }],
  };
  const team = { slots: structuredClone(slots), headerBit: 1 };
  const gregor = team.slots[11];
  gregor.egos.ALEPH = "aleph";
  gregor.slotType = 7;
  delete gregor.egos.TETH;

  const code = encodeTeamStateToOuterCode(team, withAleph);
  assert.equal(decodeOuterTeamCode(code).length, 70);
  assert.deepEqual(decodeTeamStateFromOuterCodeSafe(code, withAleph), team);
});
