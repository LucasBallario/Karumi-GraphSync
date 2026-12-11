export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS prs (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  risk TEXT,
  affected_journey_count INTEGER,
  raw_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reports (
  pr_id TEXT PRIMARY KEY,
  report_json TEXT NOT NULL,
  patch_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sync_events (
  id TEXT PRIMARY KEY,
  pr_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  at TEXT NOT NULL,
  message TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS graph_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  graph_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;
