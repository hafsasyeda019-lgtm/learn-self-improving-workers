import type { Block, CallModel, Message, Tool, ToolResult } from "./model.ts";

export type RunTool = (name: string, input: unknown) => Promise<string>;

export interface Turn {
  number: number;
  requestId: string;
  stopReason: string;
  toolCalls: { name: string; input: unknown; failed: boolean }[];
  inputTokens: number;
  outputTokens: number;
}

export interface LoopResult {
  // Only "finished" means the text is a complete answer.
  outcome: "finished" | "cut_off" | "refused" | "invalid_reply" | "too_many_turns";
  text: string;
  messages: Message[];
  turns: Turn[];
}

export async function runLoop(options: {
  callModel: CallModel;
  runTool: RunTool;
  tools: Tool[];
  system: string;
  task: string;
  maxTurns: number;
  onTurn?: (turn: Turn) => void;
}): Promise<LoopResult> {
  const { callModel, runTool, tools, system, task, maxTurns, onTurn } = options;

  // The model remembers nothing between calls. This array is the whole memory.
  const messages: Message[] = [{ role: "user", content: task }];
  const turns: Turn[] = [];

  for (let number = 1; number <= maxTurns; number++) {
    // 1. CALL: send the whole conversation every time.
    const reply = await callModel({ system, messages, tools });
    const turn: Turn = {
      number,
      requestId: reply.requestId,
      stopReason: reply.stopReason,
      toolCalls: [],
      inputTokens: reply.inputTokens,
      outputTokens: reply.outputTokens,
    };
    turns.push(turn);

    const stop = (outcome: LoopResult["outcome"]): LoopResult => {
      onTurn?.(turn);
      return { outcome, text: textOf(reply.content), messages, turns };
    };

    // An invalid reply is thrown away: it is not kept, and its tool calls never run.
    if (reply.stopReason === "schema_enforcement_failed") return stop("invalid_reply");

    // 2. KEEP: add the reply unchanged, tool_use blocks included.
    messages.push({ role: "assistant", content: reply.content });

    // 3. CHECK: the stop reason decides what happens next, never the text.
    switch (reply.stopReason) {
      case "end_turn":
      case "stop_sequence":
        return stop("finished");

      case "max_tokens":
      case "model_context_window_exceeded":
        // The reply was cut short, so it must not pass as an answer.
        return stop("cut_off");

      case "refusal":
        // A refusal is an answer. Sending the same request again won't change it.
        return stop("refused");

      case "pause_turn":
        // The API paused a long turn. Sending the array back continues it.
        onTurn?.(turn);
        continue;

      case "tool_use": {
        // 4. RUN every tool the model asked for, then 5. RETURN all the results
        // together in one user message.
        const results: ToolResult[] = [];
        for (const block of reply.content) {
          if (block.type !== "tool_use") continue;
          const result = await runOneTool(runTool, block.id, block.name, block.input);
          turn.toolCalls.push({ name: block.name, input: block.input, failed: result.is_error === true });
          results.push(result);
        }
        if (results.length === 0) return stop("invalid_reply");
        messages.push({ role: "user", content: results });
        onTurn?.(turn);
        continue;
      }

      default: {
        // If a new stop reason is ever added, TypeScript reports an error here.
        const unknown: never = reply.stopReason;
        throw new Error(`Unknown stop reason: ${String(unknown)}`);
      }
    }
  }

  return { outcome: "too_many_turns", text: "", messages, turns };
}

// A failing tool must not crash the run. The model is told what went wrong instead.
async function runOneTool(runTool: RunTool, id: string, name: string, input: unknown): Promise<ToolResult> {
  try {
    return { type: "tool_result", tool_use_id: id, content: await runTool(name, input) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { type: "tool_result", tool_use_id: id, content: message, is_error: true };
  }
}

function textOf(content: Block[]): string {
  return content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("\n");
}
