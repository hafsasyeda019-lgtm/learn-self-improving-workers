import { z } from "zod";
import { Verdict } from "./results.ts";

// The answer to one page: one decision for each paper on it. The SDK gives the model this shape,
// and the same schema checks what comes back.
export const PageAnswer = z.strictObject({
  decisions: z.array(z.strictObject({
    invoice: z.string().describe("The paper's number, exactly as the list shows it."),
    verdict: Verdict,
    reason: z.string().min(1).max(300).describe("The numbers you compared, under 200 characters."),
  })).describe("One for each paper on the page. Empty when the page is empty."),
});
