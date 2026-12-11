import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import type {
  HealPatch,
  ImpactReport,
  KnowledgeGraph,
  PullRequestMeta,
  SyncEvent,
} from "../types";
import { SCHEMA_SQL } from "./schema";

let dbSingleton: Database.Database | null = null;

function isServerlessFs(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

export function dbPath(): string {
  if (process.env.DEMO_SYNC_DB) return process.env.DEMO_SYNC_DB;
  // Vercel/Lambda: app root is read-only; /tmp is writable (ephemeral per instance).
  if (isServerlessFs()) return path.join("/tmp", "demo-sync.db");
  return path.join(process.cwd(), "data/demo-sync.db");
}

export function getDb(): Database.Database {
  if (dbSingleton) return dbSingleton;
  const file = dbPath();
  try {
    if (file !== ":memory:") {
      fs.mkdirSync(path.dirname(file), { recursive: true });
    }
    dbSingleton = new Database(file);
  } catch (err) {
    // Last resort on locked-down hosts: in-memory (resets every cold start).
    console.error("SQLite file open failed, falling back to :memory:", err);
    dbSingleton = new Database(":memory:");
  }
  dbSingleton.exec(SCHEMA_SQL);
  return dbSingleton;
}

export function closeDb(): void {
  dbSingleton?.close();
  dbSingleton = null;
}

export function saveReport(report: ImpactReport, patch: HealPatch): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO reports (pr_id, report_json, patch_json, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(pr_id) DO UPDATE SET
       report_json=excluded.report_json,
       patch_json=excluded.patch_json,
       created_at=excluded.created_at`,
  ).run(report.prId, JSON.stringify(report), JSON.stringify(patch), new Date().toISOString());
}

export function getReport(
  prId: string,
): { report: ImpactReport; patch: HealPatch } | null {
  const row = getDb()
    .prepare(`SELECT report_json, patch_json FROM reports WHERE pr_id = ?`)
    .get(prId) as { report_json: string; patch_json: string } | undefined;
  if (!row) return null;
  return {
    report: JSON.parse(row.report_json),
    patch: JSON.parse(row.patch_json),
  };
}

export function appendEvent(event: SyncEvent): void {
  getDb()
    .prepare(
      `INSERT INTO sync_events (id, pr_id, kind, at, message) VALUES (?, ?, ?, ?, ?)`,
    )
    .run(event.id, event.prId, event.kind, event.at, event.message);
}

export function listEvents(prId?: string): SyncEvent[] {
  const db = getDb();
  const rows = (
    prId
      ? db
          .prepare(
            `SELECT id, pr_id, kind, at, message FROM sync_events WHERE pr_id = ? ORDER BY at ASC`,
          )
          .all(prId)
      : db
          .prepare(
            `SELECT id, pr_id, kind, at, message FROM sync_events ORDER BY at ASC`,
          )
          .all()
  ) as { id: string; pr_id: string; kind: SyncEvent["kind"]; at: string; message: string }[];
  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    prId: r.pr_id,
    at: r.at,
    message: r.message,
  }));
}

export function upsertPrMeta(meta: PullRequestMeta): void {
  getDb()
    .prepare(
      `INSERT INTO prs (id, source, title, status, risk, affected_journey_count, raw_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         source=excluded.source,
         title=excluded.title,
         status=excluded.status,
         risk=excluded.risk,
         affected_journey_count=excluded.affected_journey_count,
         raw_json=excluded.raw_json`,
    )
    .run(
      meta.id,
      meta.source,
      meta.title,
      meta.status,
      meta.risk ?? null,
      meta.affectedJourneyCount ?? null,
      JSON.stringify(meta),
    );
}

export function listPrMetas(): PullRequestMeta[] {
  const rows = getDb()
    .prepare(`SELECT raw_json FROM prs ORDER BY id ASC`)
    .all() as { raw_json: string }[];
  return rows.map((r) => JSON.parse(r.raw_json));
}

export function saveGraphSnapshot(graph: KnowledgeGraph): void {
  getDb()
    .prepare(
      `INSERT INTO graph_state (id, graph_json, updated_at) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET graph_json=excluded.graph_json, updated_at=excluded.updated_at`,
    )
    .run(JSON.stringify(graph), new Date().toISOString());
}

export function loadGraphSnapshot(): KnowledgeGraph | null {
  const row = getDb()
    .prepare(`SELECT graph_json FROM graph_state WHERE id = 1`)
    .get() as { graph_json: string } | undefined;
  return row ? JSON.parse(row.graph_json) : null;
}
