import { DurableObject } from "cloudflare:workers";
import { z } from "zod";
import type { Credential } from "./schema.ts";

// One vault: the credential of one person at one company, for one connector. It can be put in,
// replaced and removed, but nothing here ever answers with a secret, except to a session of this
// same person and company, on this host.
//
// The learner's design call (NOTES.md, Decisions): each token lives 10 minutes. The vault renews
// it by itself, only until the run ends. Then the credential is removed.
//
// Step 07 adds a standing credential, for runs that start with nobody there (NOTES.md, Decisions).
// Its tokens live 10 minutes too, but it stays after a run, until the person turns automatic runs
// off or the sign-in server refuses to renew it. It is in a vault of its own.

// Asked before every step of a session. A token with less than this left is renewed first.
const MARGIN_MS = 2 * 60_000;
// The lid for a run that never reports its end. After this the credential is gone, whatever happened.
export const LONGEST_RUN_MS = 60 * 60_000;

const Meta = z.object({ id: z.string(), company: z.string(), person: z.string() });
type Meta = z.infer<typeof Meta>;
// null: no end date of its own (a standing credential).
type Stored = Credential & { endsAt: number | null };
const TokenReply = z.object({ access_token: z.string(), refresh_token: z.string().optional(), expires_in: z.number() });

export type TokenAnswer = { token: string; renewed: boolean } | { ended: string };

export class Vault extends DurableObject<Env> {
  #renewing: Promise<TokenAnswer> | undefined;

  create(meta: Meta): void {
    if (this.ctx.storage.kv.get("meta")) throw new Error("This vault exists.");
    this.ctx.storage.kv.put("meta", meta);
  }

  // What anyone outside may know: whose it is, and whether it holds something. Never a secret.
  describe(): (Meta & { credential: { url: string; token_ends_at: string; ends_at: string | null } | null }) | null {
    const meta = this.#meta();
    if (!meta) return null;
    const about = this.ctx.storage.kv.get<{ url: string; token_ends_at: string; ends_at: string | null }>("about");
    return { ...meta, credential: about ?? null };
  }

  // A second sign-in replaces the credential. A vault never holds two for one address.
  async put(credential: Credential): Promise<boolean> {
    if (!this.#meta()) return false;
    await this.#save({ ...credential, endsAt: credential.standing ? null : Date.now() + LONGEST_RUN_MS });
    if (credential.standing) await this.ctx.storage.deleteAlarm();
    else await this.ctx.storage.setAlarm(Date.now() + LONGEST_RUN_MS);
    return true;
  }

  // For the session only. The caller names whose run it is, and the vault checks that it is its own.
  async tokenFor(owner: { company: string; person: string }, url: string): Promise<TokenAnswer> {
    const meta = this.#meta();
    if (!meta || meta.company !== owner.company || meta.person !== owner.person) return { ended: "This vault is not for this run." };
    // Two steps that ask at once must not both spend the same refresh token.
    return (this.#renewing ??= this.#token(url).finally(() => (this.#renewing = undefined)));
  }

  // Before a run that nobody started by hand: is the permission still there? "refused" is for good.
  async renew(): Promise<"renewed" | "refused" | "unreachable"> {
    const url = this.describe()?.credential?.url;
    if (!url) return "refused";
    await this.#renewing;
    const answer = await (this.#renewing = this.#token(url, true).finally(() => (this.#renewing = undefined)));
    if ("ended" in answer) return this.describe()?.credential ? "unreachable" : "refused";
    return answer.renewed ? "renewed" : "unreachable";
  }

  // The session is over. A standing credential stays for the next run.
  async runEnded(): Promise<void> {
    if (!(await this.#open())?.standing) await this.remove();
  }

  async #token(url: string, now = false): Promise<TokenAnswer> {
    const c = await this.#open();
    if (!c || c.url !== url) return { ended: "The vault holds no credential for this connector." };
    if (c.endsAt !== null && Date.now() >= c.endsAt) return (await this.remove(), { ended: "The credential reached its end date." });
    if (!now && c.expires_at - Date.now() > MARGIN_MS) return { token: c.access_token, renewed: false };

    let response: Response;
    try {
      response = await fetch(c.token_endpoint, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", authorization: `Basic ${btoa(`${c.client_id}:${c.client_secret}`)}` },
        body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: c.refresh_token, resource: url }),
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      // The sign-in server is away. The token in hand may still be good for a little while.
      return c.expires_at > Date.now() ? { token: c.access_token, renewed: false } : { ended: "The sign-in server could not be reached to renew the token." };
    }
    const reply = TokenReply.safeParse(await response.json().catch(() => undefined));
    // The sign-in server itself is in trouble. That says nothing about the permission.
    if (response.status >= 500 || response.status === 429) return c.expires_at > Date.now() ? { token: c.access_token, renewed: false } : { ended: `The sign-in server could not renew the token just now (${response.status}).` };
    // Refused means the person or the portal lost this access. Never try again with it.
    if (!response.ok || !reply.success) return (await this.remove(), { ended: `The sign-in server refused to renew the token (${response.status}).` });
    // Rotation: the old refresh token is dead, so the new one is saved before anything else.
    await this.#save({ ...c, access_token: reply.data.access_token, refresh_token: reply.data.refresh_token ?? c.refresh_token, expires_at: Date.now() + reply.data.expires_in * 1000 });
    return { token: reply.data.access_token, renewed: true };
  }

  // The run ended. The sign-in server is told too, so the refresh token is dead everywhere.
  async remove(): Promise<void> {
    const c = await this.#open();
    this.ctx.storage.kv.delete("credential");
    this.ctx.storage.kv.delete("about");
    await this.ctx.storage.deleteAlarm();
    if (!c) return;
    await fetch(c.token_endpoint.replace(/\/token$/, "/revoke"), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", authorization: `Basic ${btoa(`${c.client_id}:${c.client_secret}`)}` },
      body: new URLSearchParams({ token: c.refresh_token, token_type_hint: "refresh_token" }),
      signal: AbortSignal.timeout(20_000),
    }).then((r) => r.body?.cancel()).catch(() => undefined);
  }

  override async alarm(): Promise<void> {
    await this.remove();
  }

  #meta(): Meta | undefined {
    return this.ctx.storage.kv.get<Meta>("meta");
  }

  // Encrypted with a key that is not in the storage, so a copy of the storage alone opens nothing.
  async #key(): Promise<CryptoKey> {
    return crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", new TextEncoder().encode(this.env.VAULT_KEY)), "AES-GCM", false, ["encrypt", "decrypt"]);
  }
  async #save(c: Stored): Promise<void> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(this.#meta()!.id) }, await this.#key(), new TextEncoder().encode(JSON.stringify(c)));
    this.ctx.storage.kv.put("credential", { iv, sealed });
    this.ctx.storage.kv.put("about", { url: c.url, token_ends_at: new Date(c.expires_at).toISOString(), ends_at: c.endsAt === null ? null : new Date(c.endsAt).toISOString() });
  }
  async #open(): Promise<Stored | undefined> {
    const kept = this.ctx.storage.kv.get<{ iv: Uint8Array; sealed: ArrayBuffer }>("credential");
    if (!kept) return undefined;
    const text = await crypto.subtle.decrypt({ name: "AES-GCM", iv: kept.iv, additionalData: new TextEncoder().encode(this.#meta()!.id) }, await this.#key(), kept.sealed);
    return JSON.parse(new TextDecoder().decode(text)) as Stored;
  }
}
