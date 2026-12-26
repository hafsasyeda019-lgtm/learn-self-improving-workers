-- Part II, step 06: which vault belongs to which person at which company. Only the vault's
-- id is here, never a token. The portal's server reads it, and no page ever sees it.
CREATE TABLE agent_vaults (
  org_id     TEXT NOT NULL REFERENCES organization (id) ON DELETE CASCADE,
  user_id    TEXT NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
  vault_id   TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (org_id, user_id)
);
