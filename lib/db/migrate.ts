import fs from "node:fs";
import { listFixturePrs, loadSeed } from "../seed/load-seed";
import {
  closeDb,
  dbPath,
  getDb,
  saveGraphSnapshot,
  upsertPrMeta,
} from "./client";

function reset(): void {
  closeDb();
  const file = dbPath();
  if (fs.existsSync(file)) fs.unlinkSync(file);
  getDb();
  const graph = loadSeed();
  saveGraphSnapshot(graph);
  for (const pr of listFixturePrs()) {
    upsertPrMeta({ ...pr, status: "open" });
  }
  console.log(`Reset DB at ${file}`);
}

function migrate(): void {
  getDb();
  if (!fs.existsSync(dbPath()) || process.argv.includes("--reset")) {
    reset();
    return;
  }
  console.log(`Migrated schema at ${dbPath()}`);
}

migrate();
