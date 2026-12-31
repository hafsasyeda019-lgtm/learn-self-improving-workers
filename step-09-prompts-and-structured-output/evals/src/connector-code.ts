// The connector's own programs, so an eval company is made exactly like a real one. They are loaded by
// path because the connector is type-checked with the settings of a Worker, and this folder is not.
import type { ApData } from "./cases.ts";

type Tx = { query(sql: string, params?: unknown[]): Promise<unknown[]> };
const load = (path: string): Promise<any> => import(new URL(`../../connector/${path}`, import.meta.url).href);
const [seed, pg, identity] = await Promise.all([load("db/seed-ap.ts"), load("scripts/pg-tx.ts"), load("src/worker-identity.ts")]);

export const seedAp: (tx: Tx, orgId: string, data: ApData) => Promise<unknown> = seed.seedAp;
export const withTenantTx: <T>(connectionString: string, orgId: string, work: (tx: Tx) => Promise<T>) => Promise<T> = pg.withTenantTx;
export const workerIdentityRows: (w: { clientId: string; secret: string; orgId: string; resource: string }) => Promise<{ sql: string; params: (string | number)[] }[]> = identity.workerIdentityRows;
