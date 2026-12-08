import assert from "node:assert/strict";
import test from "node:test";
import { inferGameIds } from "../src/gameIds.ts";

const sinner = "Yi Sang";
const identity = (page, releaseDate) => ({ page, name: page.replaceAll("_", " "), sinner, releaseDate });
const ego = (name) => ({ page: `${name.replaceAll(" ", "_")}_Yi_Sang`, name: `${name} Yi Sang`, sinner });
const baseEgo = ego("Crow’s Eye View");
const alternate = ego("Bygone Days");
const followUp = ego("A New E.G.O");
const moduleRows = (...records) => records.map(({ name }) => `["${name}"] = { sinner = "${sinner}" },`).join("\n");

test("appends identities after the dated anchors, keeping the known launch order", () => {
  const launchFirst = identity("First_Launch_ID", "2023-02-27");
  const launchSecond = identity("Second_Launch_ID", "2023-02-27");
  const latest = identity("First_Banner_ID", "2023-06-15");
  const released = identity("Next_Banner_ID", "2023-09-14");
  const current = { identities: { [launchFirst.page]: 10101, [launchSecond.page]: 10102, [latest.page]: 10103 }, egos: {} };
  const result = inferGameIds(current, [released, launchSecond, launchFirst, latest], [], "");
  assert.deepEqual(result.identities, { ...current.identities, [released.page]: 10104 });
  assert.deepEqual(inferGameIds(result, [released, launchSecond, launchFirst, latest], [], ""), result);
});

test("leaves ambiguous identity dates and incomplete anchor sets pending", () => {
  const latest = identity("Latest_ID", "2026-11-26");
  const first = identity("New_ID", "2026-12-10");
  const second = identity("Other_New_ID", "2026-12-10");
  const later = identity("Later_ID", "2026-12-17");
  const current = { identities: { LCB_Sinner: 10101, [latest.page]: 10117 }, egos: {} };
  const tied = inferGameIds(current, [latest, first, second, later], [], "");
  assert.deepEqual(tied.identities, current.identities);
  const missingAnchor = inferGameIds(current, [identity("LCB_Sinner", "2023-02-27"), first], [], "");
  assert.deepEqual(missingAnchor.identities, current.identities);
});

test("follows the wiki E.G.O module order while existing numeric anchors agree", () => {
  const current = { identities: {}, egos: { [baseEgo.page]: 20101, [alternate.page]: 20102 } };
  const records = [baseEgo, followUp, alternate];
  const appended = inferGameIds(current, [], records, moduleRows(baseEgo, alternate, followUp));
  assert.deepEqual(appended.egos, { ...current.egos, [followUp.page]: 20103 });

  const shifted = inferGameIds(current, [], records, moduleRows(baseEgo, followUp, alternate));
  assert.deepEqual(shifted.egos, current.egos);
  assert.deepEqual(inferGameIds(current, [], records, "").egos, current.egos);
});
