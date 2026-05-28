export const createTablesSql = [
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    consultant_notes TEXT NOT NULL DEFAULT '',
    desired_outcome TEXT,
    existing_tools TEXT,
    data_privacy TEXT,
    sector TEXT,
    budget_indication REAL,
    result_json TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS session_annotations (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    author TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
] as const

