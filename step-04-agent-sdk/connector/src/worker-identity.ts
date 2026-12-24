// The rows that make an AP worker identity: an OAuth client that may only
// ask for ap:read, and the one company it works for. Used by
// scripts/worker-identity.ts and the tests. The secret is stored as a SHA-256
// hash, the way Better Auth checks it, so the database never holds it.
import { SCOPE_AP_READ } from "./scope-names.ts";

export interface WorkerIdentity {
  clientId: string;
  secret: string;
  orgId: string;
  // The /mcp URL its tokens are for. The server adds that resource on its first request.
  resource: string;
  // TESTS ONLY: a company in the client record that differs from orgId.
  tokenOrg?: string;
}

export async function workerIdentityRows(w: WorkerIdentity): Promise<{ sql: string; params: (string | number)[] }[]> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(w.secret)));
  const hash = btoa(String.fromCharCode(...digest)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const now = new Date().toISOString();
  return [
    {
      sql: `INSERT INTO "oauthClient" ("id", "clientId", "clientSecret", "disabled", "name", "scopes", "clientCredentialsScopes", "redirectUris", "tokenEndpointAuthMethod", "grantTypes", "responseTypes", "metadata", "createdAt", "updatedAt")
            VALUES (?, ?, ?, 0, 'AP desk worker', ?, ?, '[]', 'client_secret_basic', '["client_credentials"]', '[]', ?, ?, ?)`,
      params: [crypto.randomUUID(), w.clientId, hash, JSON.stringify([SCOPE_AP_READ]), JSON.stringify([SCOPE_AP_READ]), JSON.stringify({ worker_org_id: w.tokenOrg ?? w.orgId }), now, now],
    },
    { sql: `INSERT INTO "oauthClientResource" ("id", "clientId", "resourceId", "createdAt") VALUES (?, ?, ?, ?)`, params: [crypto.randomUUID(), w.clientId, w.resource, now] },
    { sql: "INSERT INTO worker_identity (client_id, org_id) VALUES (?, ?)", params: [w.clientId, w.orgId] },
  ];
}
