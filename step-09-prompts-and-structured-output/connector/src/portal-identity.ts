// The portal as an app of this sign-in server: a confidential client that may ask a person for
// ap:read and nothing else. Used by scripts/portal-identity.ts and the tests. Only a hash of its
// secret is stored, the way Better Auth checks it.
import { SCOPE_AP_READ } from "./scope-names.ts";

export const PORTAL_CLIENT_ID = "stockroom-portal";
export const PORTAL_SCOPES = ["openid", "offline_access", SCOPE_AP_READ];

export const sha256url = async (text: string) => {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return btoa(String.fromCharCode(...digest)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

export async function portalClientRows(p: { secret: string; redirectUri: string; resource: string }): Promise<{ sql: string; params: (string | number)[] }[]> {
  const now = new Date().toISOString();
  return [
    { sql: `DELETE FROM "oauthClient" WHERE "clientId" = ?`, params: [PORTAL_CLIENT_ID] },
    {
      sql: `INSERT INTO "oauthClient" ("id", "clientId", "clientSecret", "disabled", "name", "scopes", "redirectUris", "tokenEndpointAuthMethod", "grantTypes", "responseTypes", "requirePKCE", "createdAt", "updatedAt")
            VALUES (?, ?, ?, 0, 'Stockroom portal', ?, ?, 'client_secret_basic', '["authorization_code","refresh_token"]', '["code"]', 1, ?, ?)`,
      params: [crypto.randomUUID(), PORTAL_CLIENT_ID, await sha256url(p.secret), JSON.stringify(PORTAL_SCOPES), JSON.stringify([p.redirectUri]), now, now],
    },
    { sql: `INSERT INTO "oauthClientResource" ("id", "clientId", "resourceId", "createdAt") VALUES (?, ?, ?, ?)`, params: [crypto.randomUUID(), PORTAL_CLIENT_ID, p.resource, now] },
  ];
}
