import { z } from "zod";

// Talks to the host. The key goes into a header and nowhere else.
const Event = z.looseObject({ n: z.number(), id: z.string(), type: z.string(), at: z.string() });
export type HostEvent = z.infer<typeof Event>;
const SessionReply = z.object({
  session: z.object({ id: z.string(), company: z.string(), status: z.enum(["running", "idle"]), stop: z.string().nullable(), turns: z.number(), usd: z.number(), waiting: z.array(z.string()) }),
  events: z.array(Event),
});
export type SessionReply = z.infer<typeof SessionReply>;
const Resource = z.object({ id: z.string(), version: z.number(), config: z.record(z.string(), z.unknown()) });
export type Resource = z.infer<typeof Resource>;

export function hostClient(env: Record<string, string | undefined>, fetcher: typeof fetch = fetch) {
  const base = env.HOST_URL?.replace(/\/$/, "");
  const key = env.HOST_API_KEY;
  if (!base || !key) throw new Error("HOST_URL or HOST_API_KEY is missing in agent/.env.");
  const send = async (method: string, path: string, body?: unknown): Promise<{ status: number; json: unknown }> => {
    const response = await fetcher(`${base}${path}`, { method, headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const text = await response.text();
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`The host answered ${response.status} with something that is not JSON.`);
    }
    if (!response.ok && response.status !== 404) throw new Error(`The host refused (${response.status}): ${z.object({ error: z.string() }).safeParse(json).data?.error ?? "no reason given"}`);
    return { status: response.status, json };
  };
  return {
    base,
    async get(kind: string, id: string): Promise<Resource | undefined> {
      const { status, json } = await send("GET", `/${kind}/${id}`);
      return status === 404 ? undefined : Resource.parse(json);
    },
    create: async (kind: string, config: unknown): Promise<Resource> => Resource.parse((await send("POST", `/${kind}`, { config })).json),
    update: async (kind: string, id: string, version: number, config: unknown): Promise<Resource> => Resource.parse((await send("PUT", `/${kind}/${id}`, { version, config })).json),
    startSession: async (body: unknown): Promise<string> => z.object({ id: z.string() }).parse((await send("POST", "/sessions", body)).json).id,
    async read(id: string, after = 0): Promise<SessionReply> {
      const { status, json } = await send("GET", `/sessions/${id}/events?after=${after}`);
      if (status === 404) throw new Error(`There is no session ${id} on this host.`);
      return SessionReply.parse(json);
    },
    sendEvent: async (id: string, event: unknown): Promise<void> => void (await send("POST", `/sessions/${id}/events`, event)),
  };
}
export type Host = ReturnType<typeof hostClient>;
