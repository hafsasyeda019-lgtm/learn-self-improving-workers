import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { answersFolder } from "./cases.ts";

// Counts for a whole page of sealed cases. Never which case, and never what was in it.
const HoldoutPage = z.strictObject({
  worker: z.string(), papers: z.string(), company: z.string(), page: z.number(), at: z.string(),
  total: z.number(), right: z.number(), firstRight: z.number(), wrongApproved: z.number(), goodBills: z.number(), goodHeld: z.number(), cost: z.number(),
});
export type HoldoutPage = z.infer<typeof HoldoutPage>;
const Isolation = z.strictObject({ worker_version: z.string(), at: z.string(), tried: z.number(), refused: z.number(), worker: z.strictObject({ asked: z.number(), refused: z.number() }) });

const holdoutFile = join(answersFolder, "holdout.json");
const isolationFile = join(answersFolder, "isolation.json");
const read = (file: string): unknown => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined);
const write = (file: string, value: unknown) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};

export const readHoldout = (): HoldoutPage[] => z.array(HoldoutPage).parse(read(holdoutFile) ?? []);
export const saveHoldout = (page: HoldoutPage) => write(holdoutFile, [...readHoldout().filter((h) => !(h.company === page.company && h.page === page.page)), page]);
export const readIsolation = () => Isolation.optional().parse(read(isolationFile));
export const saveIsolation = (result: z.infer<typeof Isolation>) => write(isolationFile, result);
