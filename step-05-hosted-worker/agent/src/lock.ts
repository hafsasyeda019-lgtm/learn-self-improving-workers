import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { folder } from "./config.ts";
import { fingerprint, type Key, type Wanted } from "./files.ts";
import type { Host, Resource } from "./host.ts";

// The lock file says what is live: the id, the version and a fingerprint of each resource.
// It holds no key and no secret, so it is committed.
const Entry = z.strictObject({ id: z.string(), version: z.number(), sha256: z.string() });
const Lock = z.strictObject({ host: z.string(), resources: z.partialRecord(z.enum(["environment", "agent", "open_door_test"]), Entry) });
export type Lock = z.infer<typeof Lock>;

export const lockFile = (laptop: boolean) => join(folder, laptop ? "agent.lock.laptop.json" : "agent.lock.json");
export async function readLock(file: string): Promise<Lock | undefined> {
  try {
    return Lock.parse(JSON.parse(await readFile(file, "utf8")));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}
export const writeLock = (file: string, lock: Lock) => writeFile(file, `${JSON.stringify(lock, null, 2)}\n`);

export interface Change {
  key: Key;
  action: "create" | "update" | "keep";
  live: Resource | undefined;
  lines: string[];
}
export type Plan = { changes: Change[] } | { refused: string[] };

// Compares three things: the files (what I want), the lock file (what I last applied) and the host
// (what is live). If the host differs from the lock file, somebody changed it outside the files.
export async function makePlan(wanted: Wanted, lock: Lock | undefined, host: Pick<Host, "get" | "base">): Promise<Plan> {
  const refused: string[] = [];
  const changes: Change[] = [];
  if (lock && lock.host !== host.base) return { refused: [`The lock file belongs to another host (${lock.host}).`] };
  for (const [key, { kind, config }] of Object.entries(wanted.resources) as [Key, Wanted["resources"][Key]][]) {
    const locked = lock?.resources[key];
    if (!locked) {
      changes.push({ key, action: "create", live: undefined, lines: difference({}, config) });
      continue;
    }
    const live = await host.get(kind, locked.id);
    if (!live) refused.push(`${key} (${locked.id}) is in the lock file, but it is not on the host.`);
    else if (live.version !== locked.version || fingerprint(live.config) !== locked.sha256) {
      refused.push(`${key} was changed outside the files: the lock file has version ${locked.version}, the host has version ${live.version}.`, ...difference(config, live.config).map((line) => `    file -> host ${line}`));
    } else {
      const lines = difference(live.config, config);
      changes.push({ key, action: lines.length ? "update" : "keep", live, lines });
    }
  }
  return refused.length ? { refused } : { changes };
}

export async function applyPlan(changes: Change[], wanted: Wanted, lock: Lock | undefined, host: Host, save: (lock: Lock) => Promise<void>): Promise<Lock> {
  const next: Lock = { host: host.base, resources: { ...lock?.resources } };
  for (const { key, action, live } of changes) {
    if (action === "keep") continue;
    const { kind, config } = wanted.resources[key];
    const made = live ? await host.update(kind, live.id, live.version, config) : await host.create(kind, config);
    next.resources[key] = { id: made.id, version: made.version, sha256: fingerprint(made.config) };
    // After each one, so a broken connection half way leaves a true lock file.
    await save(next);
  }
  return next;
}

const short = (value: unknown) => {
  const text = JSON.stringify(value) ?? "(nothing)";
  return text.length > 110 ? `${text.slice(0, 107)}...` : text;
};
// One line for each value that differs. Long text shows only its changed lines.
export function difference(before: unknown, after: unknown, path = ""): string[] {
  if (fingerprint(before ?? null) === fingerprint(after ?? null)) return [];
  const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
  if (isObject(before) && isObject(after)) {
    return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap((key) => difference(before[key], after[key], path ? `${path}.${key}` : key));
  }
  if (typeof before === "string" && typeof after === "string" && (before + after).includes("\n")) {
    const [was, is] = [before.split("\n"), after.split("\n")];
    return [...was.filter((l) => !is.includes(l)).map((l) => `${path}: - ${l}`), ...is.filter((l) => !was.includes(l)).map((l) => `${path}: + ${l}`)];
  }
  return [`${path}: ${before === undefined ? "" : `${short(before)} -> `}${short(after)}`];
}
