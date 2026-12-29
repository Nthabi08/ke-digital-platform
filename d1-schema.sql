-- Reference schema. The Pages Functions create this table automatically on first use.
CREATE TABLE IF NOT EXISTS embed_signups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  site_name TEXT NOT NULL,
  website TEXT,
  mode TEXT NOT NULL,
  email TEXT
);
