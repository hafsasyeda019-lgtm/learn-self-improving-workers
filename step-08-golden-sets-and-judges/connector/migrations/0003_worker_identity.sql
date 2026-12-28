-- Part II, step 03: which company each worker belongs to. A worker is an OAuth
-- client that signs in as itself (client_credentials), never as a person.
-- src/tenant.ts reads this on every request. One worker client, one company.
CREATE TABLE worker_identity (
  client_id  TEXT PRIMARY KEY REFERENCES "oauthClient" ("clientId") ON DELETE CASCADE,
  org_id     TEXT NOT NULL REFERENCES organization (id) ON DELETE CASCADE,
  disabled   INTEGER NOT NULL DEFAULT 0 CHECK (disabled IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
