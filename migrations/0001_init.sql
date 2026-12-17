-- Current status of each centre (one row per centre, JSON as in logic.js applyReport).
CREATE TABLE status (
  centre TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Every save: which passcode, when, what it sent.
CREATE TABLE log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  centre TEXT NOT NULL,
  passcode TEXT NOT NULL,
  at TEXT NOT NULL,
  report TEXT NOT NULL
);
CREATE INDEX log_centre_at ON log (centre, at);
