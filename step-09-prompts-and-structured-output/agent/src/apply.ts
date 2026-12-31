import { createInterface } from "node:readline/promises";
import { readFiles, uncommitted } from "./files.ts";
import { hostClient } from "./host.ts";
import { applyPlan, lockFile, makePlan, readLock, writeLock } from "./lock.ts";

// npm run apply: shows what would change, and changes it only after a "yes".
async function main(): Promise<void> {
  const laptop = process.argv.includes("--laptop");
  const stale = await uncommitted();
  if (stale) throw new Error(`REFUSED. ${stale} Nothing was changed.`);
  const host = hostClient(process.env);
  const file = lockFile(laptop);
  const [wanted, lock] = [await readFiles(laptop), await readLock(file)];
  const plan = await makePlan(wanted, lock, host);
  console.log(`Host: ${host.base}\n`);
  if ("refused" in plan) {
    console.log("REFUSED. The live worker is not what the lock file says:\n");
    for (const line of plan.refused) console.log(`  ${line}`);
    console.log("\nNothing was changed. Bring the change into the files, or undo it on the host, and try again.");
    process.exitCode = 1;
    return;
  }
  for (const { key, action, live, lines } of plan.changes) {
    console.log(`${{ create: "+ create", update: "~ update", keep: "= keep  " }[action]} ${key}${live ? ` (version ${live.version})` : ""}`);
    for (const line of lines) console.log(`      ${line}`);
  }
  if (plan.changes.every((c) => c.action === "keep")) return void console.log("\nNothing to change.");

  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await terminal.question('\nApply this plan? Type "yes": ');
  terminal.close();
  if (answer.trim() !== "yes") return void console.log("Nothing was changed.");
  const next = await applyPlan(plan.changes, wanted, lock, host, (l) => writeLock(file, l));
  console.log("\nApplied. The lock file now has:");
  for (const [key, { id, version }] of Object.entries(next.resources)) console.log(`  ${key}: ${id}, version ${version}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
