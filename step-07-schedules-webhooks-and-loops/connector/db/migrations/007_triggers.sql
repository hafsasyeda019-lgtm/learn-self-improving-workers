-- Part II, step 07: runs that start by themselves, the outer loop's attempts, and the memory that
-- catches a webhook that comes twice.

-- What started the run. A run that was refused before it began has no session.
ALTER TABLE runs ADD COLUMN started_by text NOT NULL DEFAULT 'person' CHECK (started_by IN ('person', 'schedule', 'webhook'));
ALTER TABLE runs ALTER COLUMN session_id DROP NOT NULL;
-- [{attempt, at, passed, problems}]: each time our own code checked the run's work.
ALTER TABLE runs ADD COLUMN attempts jsonb NOT NULL DEFAULT '[]';
-- The check ends as passed or failed. The two older words stay for the runs of step 06.
ALTER TABLE runs DROP CONSTRAINT runs_status_check;
ALTER TABLE runs ADD CONSTRAINT runs_status_check CHECK (status IN ('running', 'paused', 'passed', 'failed', 'accepted', 'needs_review'));
-- Automatic runs have a vault of their own, so a person can have one open run of each sort.
DROP INDEX runs_one_open;
CREATE UNIQUE INDEX runs_one_open ON runs (org_id, user_id, (started_by = 'person')) WHERE status IN ('running', 'paused');
GRANT UPDATE (attempts) ON runs TO stockroom_app;

-- The learner's design call (NOTES.md, Decisions): the content of the invoice decides whether a
-- message is new, its id is kept beside it, and both are remembered for 30 days.
CREATE TABLE invoice_events (
  org_id       text NOT NULL,
  request_id   uuid NOT NULL,
  event_id     text NOT NULL,
  invoice      text NOT NULL,
  content_hash text NOT NULL,
  outcome      text NOT NULL CHECK (outcome IN ('new', 'duplicate', 'not_queued')),
  received_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, request_id)
);
CREATE INDEX invoice_events_latest ON invoice_events (org_id, invoice, received_at DESC);
ALTER TABLE invoice_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_events FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON invoice_events FOR ALL
  USING (org_id = current_setting('app.tenant_id', true))
  WITH CHECK (org_id = current_setting('app.tenant_id', true));
REVOKE TRUNCATE ON invoice_events FROM PUBLIC, stockroom_app, CURRENT_USER;
GRANT SELECT, INSERT, DELETE ON invoice_events TO stockroom_app;
GRANT UPDATE (outcome) ON invoice_events TO stockroom_app;
