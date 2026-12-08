// Deprecated legacy local API. See legacy/api/README.md.
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, "../../../");
const DATA_DIR = path.join(ROOT, "data");
const IMAGES_DIR = path.join(DATA_DIR, "images");

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

const identities = readJson<any[]>(path.join(DATA_DIR, "identities.json"));
const egos = readJson<any[]>(path.join(DATA_DIR, "egos.json"));
const ordinals = readJson<any>(path.resolve(__dirname, "../ordinals.json"));

if (fs.existsSync(IMAGES_DIR)) {
  app.use("/images", express.static(IMAGES_DIR));
}

const portraits = {
  identities: Object.fromEntries(
    identities
      .filter((r) => r?.page && r?.portraitUrl)
      .map((r) => [String(r.page), String(r.portraitUrl)]),
  ) as Record<string, string>,
  egos: Object.fromEntries(
    egos
      .filter((r) => r?.page && r?.portraitUrl)
      .map((r) => [String(r.page), String(r.portraitUrl)]),
  ) as Record<string, string>,
};

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/dataset", (_req, res) => {
  res.json({ identities, egos, ordinals, portraits });
});

app.post("/api/encode", (_req, res) => {
  res.status(501).json({ error: "Encode endpoint not implemented." });
});

app.post("/api/decode", (_req, res) => {
  res.status(501).json({ error: "Decode endpoint not implemented." });
});

const PORT = Number(process.env.PORT ?? 3001);
app.listen(PORT, () => {
  console.log(`[api] listening on http://localhost:${PORT}`);
  console.log(`[api] data dir: ${DATA_DIR}`);
  console.log(`[api] images dir: ${IMAGES_DIR}`);
});
