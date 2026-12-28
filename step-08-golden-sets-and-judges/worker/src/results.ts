import { appendFile, mkdir, readFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import type { Company } from "./config.ts";

export const Verdict = z.enum(["match", "mismatch", "needs a person"]);
export type Verdict = z.infer<typeof Verdict>;
export interface Row {
  invoice: string;
  verdict: Verdict;
  reason: string;
}

const Saved = z.object({ company: z.string(), invoice: z.string(), verdict: Verdict, reason: z.string(), decided_at: z.iso.datetime(), correction: z.boolean().optional() });

// Where decisions are kept between runs. The worker is read-only on Neon, so this stays a local
// file until step 12's action layer, and only this interface's other side has to change then.
export interface ResultStore {
  load(): Promise<Row[]>;
  save(row: Row): Promise<void>;
  // Takes the place of what was decided about this paper before. The old line stays in the file.
  correct(row: Row): Promise<void>;
}

const resultsFolder = join(import.meta.dirname, "..", "results");

// One file per company, one line per decision, only ever added to.
export function fileStore(company: Company, folder = resultsFolder): ResultStore & { startFresh(): Promise<void> } {
  const file = join(folder, `${company}.jsonl`);
  const append = async (line: object) => {
    await mkdir(folder, { recursive: true });
    // The newline comes first, so a half-written line can't spoil this one.
    await appendFile(file, `\n${JSON.stringify({ company, ...line, decided_at: new Date().toISOString() })}\n`);
  };
  return {
    async load() {
      let text: string;
      try {
        text = await readFile(file, "utf8");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
        throw error;
      }
      const rows = text.split("\n").flatMap((line) => {
        if (!line.trim()) return [];
        try {
          return [Saved.parse(JSON.parse(line))];
        } catch {
          // A run that was killed while writing leaves half a line. That invoice is checked again.
          return [];
        }
      });
      if (rows.some((row) => row.company !== company)) throw new Error(`${file} holds another company's results.`);
      // Only a correction replaces a line. Two plain lines for one paper both come back, so the
      // acceptance check can see that it was listed twice.
      let current: Row[] = [];
      for (const { invoice, verdict, reason, correction } of rows) {
        if (correction) current = current.filter((row) => row.invoice !== invoice);
        current.push({ invoice, verdict, reason });
      }
      return current;
    },
    save: (row) => append(row),
    correct: (row) => append({ ...row, correction: true }),
    // Keeps the old results under a dated name and starts again from nothing.
    async startFresh() {
      try {
        await rename(file, join(folder, `${company}-until-${new Date().toISOString().replaceAll(":", "-")}.jsonl`));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    },
  };
}
