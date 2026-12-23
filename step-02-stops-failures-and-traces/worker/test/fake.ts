import type { RunStop } from "../src/loop.ts";
import type { Block, CallModel, ModelReply, ModelRequest, Usage } from "../src/model.ts";
import type { ResultStore, Row } from "../src/results.ts";

export const text = (value: string): Block => ({ type: "text", text: value });
export const call = (id: string, name: string, input: unknown = {}): Block => ({ type: "tool_use", id, name, input });
export type Step = [ModelReply["stopReason"], Block[], Partial<Usage>?] | Error;

// A pretend model: it plays back the replies it was given and remembers what it was sent.
// An Error in the list is thrown, as a failed call would be.
export function fakeModel(steps: Step[]) {
  const requests: ModelRequest[] = [];
  const callModel: CallModel = async (request) => {
    requests.push(structuredClone(request));
    const step = steps[requests.length - 1];
    if (!step) throw new Error("The loop called the model more often than the test expected.");
    if (step instanceof Error) throw step;
    const [stopReason, content, usage] = step;
    return { requestId: `req-${requests.length}`, stopReason, content, inputTokens: 1, cacheReadTokens: 0, outputTokens: 1, ...usage };
  };
  return { callModel, requests };
}

// A clock that only moves when a test moves it. Sleeping moves it too, so no test really waits.
export function fakeClock() {
  let ms = 0;
  const waited: number[] = [];
  return {
    now: () => ms,
    pass: (seconds: number) => void (ms += seconds * 1000),
    sleep: async (seconds: number) => {
      waited.push(seconds);
      ms += seconds * 1000;
    },
    waited,
  };
}

export function memoryStore(rows: Row[] = []): ResultStore & { rows: Row[] } {
  return { rows, load: async () => [...rows], save: async (row) => void rows.push(row) };
}

export const allStops: RunStop[] = ["finished", "turn_limit", "cost_cap", "time_limit", "model_declined", "failed"];
