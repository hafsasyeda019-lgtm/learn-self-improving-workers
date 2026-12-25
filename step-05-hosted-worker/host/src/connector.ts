import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import type { ToolDefinition } from "./groq.ts";

export interface ToolResult {
  text: string;
  failed: boolean;
}
// What a session needs from the connector. Tests give it a pretend one.
export interface Connector {
  list(): Promise<ToolDefinition[]>;
  call(name: string, input: Record<string, unknown>): Promise<ToolResult>;
  close(): Promise<void>;
}

// `fetcher` is always the sandbox's own fetch, so even the connector is only reached when its
// host is on the allow list.
export async function openConnector(url: string, token: string, fetcher: typeof fetch): Promise<Connector> {
  const client = new Client({ name: "lsiw-step-05-host", version: "0.1.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(url), { fetch: fetcher, requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  return {
    async list() {
      const { tools } = await client.listTools();
      return tools.map((t) => ({ name: t.name, description: t.description ?? "", input_schema: t.inputSchema as Record<string, unknown> }));
    },
    async call(name, input) {
      const result = await client.callTool({ name, arguments: input }, { timeout: 60_000 });
      const text = (result.content as { type: string; text?: string }[]).map((part) => part.text ?? "").join("");
      return { text, failed: Boolean(result.isError) };
    },
    close: () => client.close(),
  };
}
