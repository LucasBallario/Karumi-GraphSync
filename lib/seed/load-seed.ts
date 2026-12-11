import fs from "node:fs";
import path from "node:path";
import type { KnowledgeGraph, PullRequestMeta } from "../types";

const seedDir = path.join(process.cwd(), "data/seed");

export function loadSeed(): KnowledgeGraph {
  const product = JSON.parse(
    fs.readFileSync(path.join(seedDir, "nova-product.json"), "utf8"),
  );
  const nodes = JSON.parse(
    fs.readFileSync(path.join(seedDir, "nova-graph.json"), "utf8"),
  );
  const journeys = JSON.parse(
    fs.readFileSync(path.join(seedDir, "nova-journeys.json"), "utf8"),
  );
  return { product, nodes, journeys };
}

export function listFixturePrs(): PullRequestMeta[] {
  const fixturesDir = path.join(seedDir, "fixtures");
  return fs
    .readdirSync(fixturesDir)
    .filter((f) => f.endsWith(".meta.json"))
    .map((f) =>
      JSON.parse(fs.readFileSync(path.join(fixturesDir, f), "utf8")),
    )
    .sort((a: PullRequestMeta, b: PullRequestMeta) =>
      a.id.localeCompare(b.id),
    );
}

export function loadFixtureDiff(prId: string): string {
  const meta = listFixturePrs().find((p) => p.id === prId);
  if (!meta) {
    throw new Error(`Unknown fixture PR: ${prId}`);
  }
  if (!meta.diffFile) {
    throw new Error(`Fixture ${prId} is missing diffFile`);
  }
  return fs.readFileSync(path.join(seedDir, "fixtures", meta.diffFile), "utf8");
}
