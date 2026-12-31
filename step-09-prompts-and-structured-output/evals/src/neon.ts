import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const API = "https://console.neon.tech/api/v2";
const PARENT = "step-09";
const vars = (file: string) => Object.fromEntries([...readFileSync(file, "utf8").matchAll(/^(\w+)=(.*)$/gm)].map((m) => [m[1]!, m[2]!.trim()]));
const Branch = z.object({ id: z.string(), name: z.string() });
const Endpoint = z.object({ host: z.string() });

export interface Database {
  name: string;
  // The owner role, for the seed data. The connector gets the role that row-level security binds.
  owner: string;
  app: string;
  remove(): Promise<void>;
}

// A new branch for each run, from step-09, so no eval ever writes to the step's own data. Neon deletes
// it by itself after 6 hours if this program is stopped half way.
export async function freshBranch(env: Record<string, string | undefined>): Promise<Database> {
  const { NEON_API_KEY: key, NEON_PROJECT_ID: project } = env;
  if (!key || !project) throw new Error("NEON_API_KEY or NEON_PROJECT_ID is missing in evals/.env.");
  const call = async (method: string, path: string, body?: unknown): Promise<unknown> => {
    const response = await fetch(`${API}/projects/${encodeURIComponent(project)}${path}`, {
      method, headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`Neon answered ${response.status} to ${method} ${path.split("?")[0]}.`);
    return response.json();
  };
  const found = z.object({ branches: z.array(Branch) }).parse(await call("GET", `/branches?search=${PARENT}`)).branches.find((b) => b.name === PARENT);
  if (!found) throw new Error(`There is no Neon branch called ${PARENT} in this project.`);
  const now = new Date();
  const name = `eval-${now.toISOString().slice(0, 19).replaceAll(":", "-").toLowerCase()}`;
  const expires_at = new Date(now.getTime() + 6 * 3600_000).toISOString().replace(/\.\d+Z$/, "Z");
  const made = z.object({ branch: Branch, endpoints: z.array(Endpoint).optional() }).parse(await call("POST", "/branches", { branch: { name, parent_id: found.id, expires_at }, endpoints: [{ type: "read_write" }] }));
  const remove = async () => void (await call("DELETE", `/branches/${made.branch.id}`));
  try {
    const host = made.endpoints?.[0]?.host ?? z.object({ endpoints: z.array(Endpoint).min(1) }).parse(await call("GET", `/branches/${made.branch.id}/endpoints`)).endpoints[0]!.host;
    return { name, ...urls(host), remove };
  } catch (error) {
    await remove().catch(() => undefined);
    throw error;
  }
}
// For a trial with a pretend model, and for a quick look with --step-branch: new made-up companies on step-09.
export const stepBranch = (): Database => ({ name: PARENT, ...urls(), remove: async () => undefined });

// A branch keeps its parent's roles and passwords, so only the address differs.
function urls(host?: string): { owner: string; app: string } {
  const local = vars(join(import.meta.dirname, "../../connector/.dev.vars"));
  const at = (name: string) => {
    if (!local[name]) throw new Error(`${name} is missing in connector/.dev.vars.`);
    const url = new URL(local[name]);
    if (host) url.hostname = host;
    return url.toString();
  };
  return { owner: at("DATABASE_URL"), app: at("APP_DATABASE_URL") };
}
