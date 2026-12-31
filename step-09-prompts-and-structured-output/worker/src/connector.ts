import { z } from "zod";
import type { Company } from "./config.ts";

// The worker's own sign-in. One client id and one secret per company, so a token can only ever
// speak for the company it was asked for. The worker's code never calls a tool: it hands the
// token to the AI service, which calls the connector (ARCHITECTURE.md).
const TokenReply = z.object({ access_token: z.string(), token_type: z.string(), expires_in: z.number(), scope: z.string() });

export function connectorFor(company: Company, env: Record<string, string | undefined>): { base: string; clientId: string; secret: string } {
  const base = env.CONNECTOR_URL?.replace(/\/$/, "");
  const name = `AP_WORKER_SECRET_${company.toUpperCase().replace("-", "_")}`;
  const secret = env[name];
  if (!base || !secret) throw new Error(`CONNECTOR_URL or ${name} is missing in worker/.env. Run "npm run worker:identity" in connector/.`);
  return { base, clientId: `ap-worker-${company}`, secret };
}

export async function getToken(company: Company, env: Record<string, string | undefined>, fetcher: typeof fetch = fetch): Promise<{ url: string; token: string }> {
  const { base, clientId, secret } = connectorFor(company, env);
  const url = `${base}/mcp`;
  const response = await fetcher(`${base}/api/auth/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", authorization: `Basic ${btoa(`${clientId}:${secret}`)}` },
    body: new URLSearchParams({ grant_type: "client_credentials", scope: "ap:read", resource: url }),
  });
  if (!response.ok) throw new Error(`The connector refused to sign the worker in for ${company} (HTTP ${response.status}).`);
  const reply = TokenReply.parse(await response.json());
  // The token says which company it is for. If that is ever not the one asked for, stop before any call.
  const claims = z.object({ org_id: z.string() }).parse(JSON.parse(Buffer.from(reply.access_token.split(".")[1] ?? "", "base64url").toString("utf8")));
  if (claims.org_id !== company || reply.scope !== "ap:read") throw new Error(`The token is not a read-only token for ${company}, so the run was stopped.`);
  return { url, token: reply.access_token };
}
