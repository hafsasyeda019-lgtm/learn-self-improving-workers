import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { JsonTraceSerializer } from "@opentelemetry/otlp-transformer";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from "@opentelemetry/sdk-trace";

export const tracesFolder = join(import.meta.dirname, "..", "traces");

// One recorder per run. It keeps the run's spans in memory and writes them once, at the end,
// in OpenTelemetry's own JSON format, so any OpenTelemetry viewer can read the file.
export function startRecorder() {
  const exporter = new InMemorySpanExporter();
  const provider = new TracerProvider({
    resource: resourceFromAttributes({ "service.name": "lsiw-step-05-worker" }),
    spanProcessors: [new SimpleSpanProcessor({ exporter })],
  });
  return {
    tracer: provider.getTracer("ap-desk-worker"),
    spans: () => exporter.getFinishedSpans(),
    async save(folder = tracesFolder): Promise<string> {
      await provider.forceFlush();
      const spans = exporter.getFinishedSpans();
      const bytes = JsonTraceSerializer.serializeRequest(spans);
      if (!bytes || !spans[0]) throw new Error("There are no spans to save.");
      await mkdir(folder, { recursive: true });
      const file = join(folder, `${spans[0].spanContext().traceId}.json`);
      await writeFile(file, bytes);
      return file;
    },
  };
}

// Only these fields may reach a trace. Everything else, such as a reason that could quote a
// supplier's text, is left out, so a whole invoice can never end up in a span.
const SAFE_FIELDS = ["purchase_order", "number", "invoice", "after", "limit"];

export function describeInput(input: unknown): string {
  if (typeof input !== "object" || input === null) return "";
  return Object.entries(input)
    .filter(([key]) => SAFE_FIELDS.includes(key))
    .map(([key, value]) => `${key}=${String(value).slice(0, 40)}`)
    .join(" ");
}
