-- Part II, step 07: what work that starts by itself needs to know, before any business data is opened.

-- Each company's own clock. last_day is the company's own date of the last morning triage that was
-- put in the inbox, so one morning gives one triage, also when the clocks change.
CREATE TABLE company_schedule (
  org_id       TEXT PRIMARY KEY REFERENCES organization (id) ON DELETE CASCADE,
  time_zone    TEXT NOT NULL,
  morning_hour INTEGER NOT NULL DEFAULT 7 CHECK (morning_hour BETWEEN 0 AND 11),
  last_day     TEXT
);

-- The learner's decision (NOTES.md): a run with nobody there uses the permission of the one person
-- who turned automatic runs on for the company. Only the vault's id is here, never a token.
CREATE TABLE automatic_runs (
  org_id     TEXT PRIMARY KEY REFERENCES organization (id) ON DELETE CASCADE,
  user_id    TEXT NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
  vault_id   TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'on' CHECK (status IN ('on', 'needs_sign_in')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Which company a webhook sender speaks for. The sender's signing key is not here: the portal works
-- it out from its own secret and the sender's id.
CREATE TABLE webhook_senders (
  sender_id TEXT PRIMARY KEY,
  org_id    TEXT NOT NULL REFERENCES organization (id) ON DELETE CASCADE,
  disabled  INTEGER NOT NULL DEFAULT 0 CHECK (disabled IN (0, 1))
);
