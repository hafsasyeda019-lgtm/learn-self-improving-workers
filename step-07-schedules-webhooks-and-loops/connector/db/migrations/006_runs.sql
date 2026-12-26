-- Part II, step 06: one row for each run a signed-in person starts from the portal.
-- org_id and user_id come from that person's own sign-in, never from a request.
CREATE TABLE runs (
  org_id      text NOT NULL,
  run_id      uuid NOT NULL,
  user_id     text NOT NULL,
  session_id  text NOT NULL,
  status      text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'paused', 'accepted', 'needs_review', 'failed')),
  total       integer NOT NULL CHECK (total >= 0),
  checked     integer NOT NULL DEFAULT 0 CHECK (checked >= 0),
  turns       integer NOT NULL DEFAULT 0,
  cost_usd    numeric(10, 6) NOT NULL DEFAULT 0,
  note        text NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  -- [{invoice, verdict, reason, proposed}]: the model's words, always shown as plain text.
  papers      jsonb NOT NULL DEFAULT '[]',
  request_id  uuid NOT NULL,
  started_at  timestamptz NOT NULL DEFAULT now(),
  ended_at    timestamptz,
  PRIMARY KEY (org_id, run_id)
);
-- A person has one vault per company, so one open run at a time.
CREATE UNIQUE INDEX runs_one_open ON runs (org_id, user_id) WHERE status IN ('running', 'paused');
CREATE INDEX runs_mine ON runs (org_id, user_id, started_at DESC);

ALTER TABLE runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE runs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON runs FOR ALL
  USING (org_id = current_setting('app.tenant_id', true))
  WITH CHECK (org_id = current_setting('app.tenant_id', true));
REVOKE TRUNCATE ON runs FROM PUBLIC, stockroom_app, CURRENT_USER;
GRANT SELECT, INSERT ON runs TO stockroom_app;
-- Who a run belongs to can never be changed.
GRANT UPDATE (status, checked, turns, cost_usd, note, papers, ended_at) ON runs TO stockroom_app;
