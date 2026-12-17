-- Who saved: IP, country and browser of every save (cleared after 90 days).
ALTER TABLE log ADD COLUMN ip TEXT;
ALTER TABLE log ADD COLUMN country TEXT;
ALTER TABLE log ADD COLUMN ua TEXT;

-- Wrong passcodes (deleted after 90 days).
CREATE TABLE failed (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  centre TEXT NOT NULL,
  at TEXT NOT NULL,
  ip TEXT,
  country TEXT,
  ua TEXT
);
CREATE INDEX failed_at ON failed (at);

-- API reads: one row per key per day.
CREATE TABLE api_usage (
  key TEXT NOT NULL,
  day TEXT NOT NULL,
  requests INTEGER NOT NULL,
  last_at TEXT NOT NULL,
  PRIMARY KEY (key, day)
);
