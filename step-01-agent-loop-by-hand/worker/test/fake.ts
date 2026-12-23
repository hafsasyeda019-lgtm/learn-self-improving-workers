import type { Block, CallModel, ModelReply, ModelRequest } from "../src/model.ts";

export const text = (value: string): Block => ({ type: "text", text: value });
export const call = (id: string, name: string, input: unknown = {}): Block => ({ type: "tool_use", id, name, input });

// A pretend model: it plays back the replies it was given and remembers what it was sent.
export function fakeModel(replies: [ModelReply["stopReason"], Block[]][]) {
  const requests: ModelRequest[] = [];
  const callModel: CallModel = async (request) => {
    requests.push(structuredClone(request));
    const reply = replies[requests.length - 1];
    if (!reply) throw new Error("The loop called the model more often than the test expected.");
    return { requestId: `req-${requests.length}`, stopReason: reply[0], content: reply[1], inputTokens: 1, outputTokens: 1 };
  };
  return { callModel, requests };
}
