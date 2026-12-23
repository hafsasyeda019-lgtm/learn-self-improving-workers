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

export interface ModelReply {
  requestId: string;
  stopReason: Anthropic.StopReason;
  content: Block[];
  inputTokens: number;
  outputTokens: number;
}

export type CallModel = (request: ModelRequest) => Promise<ModelReply>;
