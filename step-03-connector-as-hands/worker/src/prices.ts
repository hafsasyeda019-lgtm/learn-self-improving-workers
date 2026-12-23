import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Usage } from "./model.ts";

const Price = z.object({ input: z.number().positive(), cached_input: z.number().positive(), output: z.number().positive() });
const PriceFile = z.object({ version: z.number(), checked_on: z.iso.date(), source: z.url(), models: z.record(z.string(), Price) });
export type Price = z.infer<typeof Price>;

export const priceFile = PriceFile.parse(JSON.parse(readFileSync(join(import.meta.dirname, "..", "prices.json"), "utf8")));

// A cap on tokens priced at zero never stops anything, so an unknown model may not run.
export function priceOf(model: string): Price {
  const price = priceFile.models[model];
  if (!price) throw new Error(`prices.json has no price for ${model}, so the dollar cap can't work.`);
  return price;
}

export function costUsd(usage: Usage, price: Price): number {
  return (
    (usage.inputTokens * price.input + usage.cacheReadTokens * price.cached_input + usage.outputTokens * price.output) / 1e6
  );
}
