import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const repoRoot = path.resolve(__dirname, "../../..");
const dataDir = path.join(repoRoot, "data");
const outputDir = path.join(repoRoot, "apps/web/dist");
const sourceImagesDir = path.join(dataDir, "images");
const targetImagesDir = path.join(outputDir, "images");

function readJson(fileName) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, fileName), "utf8"));
}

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
  identityLevelCap: readJson("identity-level-cap.json"),
};

fs.writeFileSync(path.join(outputDir, "dataset.json"), `${JSON.stringify(dataset)}\n`);
fs.cpSync(sourceImagesDir, targetImagesDir, { recursive: true });
fs.copyFileSync(path.join(__dirname, "../src/assets/fonts/Mikodacs-OFL.txt"), path.join(outputDir, "Mikodacs-OFL.txt"));
fs.copyFileSync(path.join(__dirname, "../src/assets/fonts/BebasKai-OFL.txt"), path.join(outputDir, "BebasKai-OFL.txt"));
