import { z } from "zod";
import { Verdict } from "./results.ts";

// What the loop needs from a model that can reach the connector by itself. The loop depends on
// this, not on a provider, so tests can use a fake.
export interface ModelRequest {
  system: string;
  task: string;
  connector: { url: string; token: string; tools: readonly string[] };
}

export interface Usage {
  // inputTokens leaves out the tokens that were read from the cache.
  inputTokens: number;
  cacheReadTokens: number;
  outputTokens: number;
}

// A call the AI service made to the connector for us. We only see it afterwards.
export interface ServerToolCall {
  name: string;
  input: unknown;
  output: string;
  failed: boolean;
}

export interface ModelReply extends Usage {
  requestId: string;
  stopReason: "end_turn" | "max_tokens" | "refusal";
  text: string;
  toolCalls: ServerToolCall[];
  // The tools the service says the connector offered, when it says so.
  toolsSeen: string[];
}

export type CallModel = (request: ModelRequest, options: { timeoutMs: number }) => Promise<ModelReply>;

// The answer to one page: one decision for each paper on it.
export const Decisions = z.array(z.strictObject({ invoice: z.string(), verdict: Verdict, reason: z.string().min(1).max(300) })).min(1);

// A call that failed, sorted by whose fault it is. Only a temporary fault is worth a retry.
export class ModelCallError extends Error {
  readonly temporary: boolean;
  readonly status: number | undefined;
  readonly requestId: string | undefined;
  // How long the service asked us to wait, when it said so.
  readonly retryAfterSeconds: number | undefined;

  constructor(message: string, info: {
    temporary: boolean;
    status?: number | undefined;
    requestId?: string | undefined;
    retryAfterSeconds?: number | undefined;
  }) {
    super(message);
    this.name = "ModelCallError";
    this.temporary = info.temporary;
    this.status = info.status;
    this.requestId = info.requestId;
    this.retryAfterSeconds = info.retryAfterSeconds;
  }
}
