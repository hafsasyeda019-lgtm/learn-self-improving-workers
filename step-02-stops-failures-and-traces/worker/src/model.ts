import type Anthropic from "@anthropic-ai/sdk";

// What the loop needs from any model, in the shape of Claude's Messages API.
// The loop depends on this, not on a provider, so tests can use a fake.
export type Tool = Anthropic.Tool;
export type Message = Anthropic.MessageParam;
export type Block = Anthropic.TextBlockParam | Anthropic.ToolUseBlockParam;
export type ToolResult = Anthropic.ToolResultBlockParam;

export interface ModelRequest {
  system: string;
  messages: Message[];
  tools: Tool[];
}

export interface Usage {
  // As in Claude's API, inputTokens leaves out the tokens that were read from the cache.
  inputTokens: number;
  cacheReadTokens: number;
  outputTokens: number;
}

export interface ModelReply extends Usage {
  requestId: string;
  stopReason: Anthropic.StopReason;
  content: Block[];
}

export type CallModel = (request: ModelRequest, options: { timeoutMs: number }) => Promise<ModelReply>;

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
