import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const repoRoot = path.resolve(__dirname, "../../..");
const dataDir = path.join(repoRoot, "data");
const publicDir = path.join(repoRoot, "apps/web/public");
const sourceImagesDir = path.join(dataDir, "images");
const targetImagesDir = path.join(publicDir, "images");

function readJson(fileName) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, fileName), "utf8"));
}

fs.mkdirSync(publicDir, { recursive: true });

const gameIds = readJson("game-ids.json");

function attachGameIds(records, mapping) {
  const seen = new Set();
  return records.map((record) => {
    const gameId = mapping[record.page];
    if (!Number.isInteger(gameId)) return record;
    if (seen.has(gameId)) throw new Error(`Duplicate game ID ${gameId} for ${record.page}`);
    seen.add(gameId);
    return { ...record, gameId };
  });
}

const dataset = {
  identities: attachGameIds(readJson("identities.json"), gameIds.identities),
  egos: attachGameIds(readJson("egos.json"), gameIds.egos),
};

fs.writeFileSync(path.join(publicDir, "dataset.json"), `${JSON.stringify(dataset)}\n`);

if (fs.existsSync(sourceImagesDir)) {
  fs.rmSync(targetImagesDir, { recursive: true, force: true });
  fs.cpSync(sourceImagesDir, targetImagesDir, { recursive: true });
}
