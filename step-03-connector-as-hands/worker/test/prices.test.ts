import { expect, test } from "vitest";
import { MODEL } from "../src/config.ts";
import { costUsd, priceOf } from "../src/prices.ts";

test("the cost of step 1's real run, worked out by hand", () => {
  // 63,507 x $0.33 + 9,168 x $0.71, per million = $0.02096 + $0.00651
  expect(costUsd({ inputTokens: 63_507, cacheReadTokens: 0, outputTokens: 9_168 }, priceOf(MODEL))).toBeCloseTo(0.02747, 5);
});

test("a cached token costs less than a normal one", () => {
  const price = priceOf(MODEL);
  expect(costUsd({ inputTokens: 0, cacheReadTokens: 1000, outputTokens: 0 }, price)).toBeLessThan(costUsd({ inputTokens: 1000, cacheReadTokens: 0, outputTokens: 0 }, price));
});

test("a model without a price may not run", () => {
  expect(() => priceOf("some/other-model")).toThrow("no price");
});
