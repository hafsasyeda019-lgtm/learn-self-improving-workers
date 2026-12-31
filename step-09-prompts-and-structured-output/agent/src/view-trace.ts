import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";
import { tracesFolder } from "./trace.ts";

// A small local trace viewer: it turns one trace file into one web page with no scripts and
// no outside links. Nothing leaves this computer.
const Value = z.object({
  stringValue: z.string().optional(),
  intValue: z.union([z.number(), z.string()]).optional(),
  doubleValue: z.number().optional(),
  boolValue: z.boolean().optional(),
  arrayValue: z.object({ values: z.array(z.object({ stringValue: z.string().optional() })) }).optional(),
});
const Span = z.object({
  traceId: z.string(),
  parentSpanId: z.string().optional(),
  name: z.string(),
  startTimeUnixNano: z.string(),
  endTimeUnixNano: z.string(),
  attributes: z.array(z.object({ key: z.string(), value: Value })),
  status: z.object({ code: z.number().optional(), message: z.string().optional() }).optional(),
});
const TraceFile = z.object({ resourceSpans: z.array(z.object({ scopeSpans: z.array(z.object({ spans: z.array(Span) })) })) });

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function toHtml(json: unknown): string {
  const spans = TraceFile.parse(json).resourceSpans.flatMap((r) => r.scopeSpans.flatMap((s) => s.spans));
  const ms = (nano: string) => Number(BigInt(nano) / 1000n) / 1000;
  spans.sort((a, b) => ms(a.startTimeUnixNano) - ms(b.startTimeUnixNano) || (a.parentSpanId ? 1 : 0) - (b.parentSpanId ? 1 : 0));
  const start = Math.min(...spans.map((s) => ms(s.startTimeUnixNano)));
  const total = Math.max(...spans.map((s) => ms(s.endTimeUnixNano))) - start || 1;

  const rows = spans.map((span) => {
    const at = new Map(
      span.attributes.map(({ key, value: v }) => [
        key,
        String(v.stringValue ?? v.intValue ?? v.doubleValue ?? v.boolValue ?? v.arrayValue?.values.map((x) => x.stringValue).join(",") ?? ""),
      ]),
    );
    const failed = span.status?.code === 2;
    const kind = !span.parentSpanId ? "run" : span.name.startsWith("chat") ? "chat" : "tool";
    const took = ms(span.endTimeUnixNano) - ms(span.startTimeUnixNano);
    const cost = at.get("lsiw.cost_usd");
    const details = [
      at.get("lsiw.stop_reason") && `stop: ${at.get("lsiw.stop_reason")}`,
      at.get("lsiw.company"),
      at.get("lsiw.acceptance") && `check: ${at.get("lsiw.acceptance")}, ${at.get("lsiw.corrections")} corrections`,
      at.get("lsiw.approved") && `${at.get("lsiw.approved")} approved, ${at.get("lsiw.rejected")} rejected by a person`,
      at.get("lsiw.approval.answer") && `a person answered: ${at.get("lsiw.approval.answer")}`,
      at.get("lsiw.failures") && `${at.get("lsiw.failures")} problems found`,
      at.get("lsiw.tool.input_summary"),
      at.get("gen_ai.usage.input_tokens") &&
        `${at.get("gen_ai.usage.input_tokens")} in${at.has("gen_ai.usage.cache_read.input_tokens") ? ` (${at.get("gen_ai.usage.cache_read.input_tokens")} cached)` : ""}${!span.parentSpanId && at.get("gen_ai.usage.output_tokens") ? `, ${at.get("gen_ai.usage.output_tokens")} out` : ""}`,
      cost && `$${Number(cost).toFixed(5)}`,
      at.get("gen_ai.response.finish_reasons"),
      at.get("lsiw.request_id"),
      failed && `ERROR ${at.get("error.type") ?? ""} ${(span.status?.message ?? "").slice(0, 90)}`,
    ].filter(Boolean);
    const left = ((ms(span.startTimeUnixNano) - start) / total) * 100;
    return `<tr class="${kind}${failed ? " bad" : ""}"><td>${escape(span.name)}</td><td>${took < 1000 ? `${took.toFixed(0)} ms` : `${(took / 1000).toFixed(1)} s`}</td>` +
      `<td class="line"><i style="left:${left.toFixed(2)}%;width:${Math.max((took / total) * 100, 0.3).toFixed(2)}%"></i></td><td>${escape(details.join(" · "))}</td></tr>`;
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Trace ${escape(spans[0]?.traceId ?? "")}</title><style>
body{font:13px/1.35 system-ui,sans-serif;margin:20px;color:#1c2430;background:#fff}h1{font-size:17px;margin:0 0 10px}
table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:3px 8px;border-bottom:1px solid #e3e7ec;white-space:nowrap}
td:last-child{white-space:normal;font-size:12px}.chat td:first-child,.tool td:first-child{padding-left:24px}.run{font-weight:600}
.line{position:relative;width:26%;min-width:200px}.line i{position:absolute;top:6px;height:9px;border-radius:2px;background:#3568b8}
.tool .line i{background:#2f8f6b}.run .line i{background:#8a94a3}.bad .line i{background:#c23b3b}.bad td:last-child{color:#a32a2a}
</style><h1>Trace ${escape(spans[0]?.traceId ?? "")}: ${spans.length} spans, ${(total / 1000).toFixed(1)} s</h1>
<table><tr><th>Span</th><th>Took</th><th>When</th><th>Details</th></tr>
${rows.join("\n")}
</table></html>`;
}

async function newestTrace(): Promise<string> {
  const files = (await readdir(tracesFolder)).filter((f) => f.endsWith(".json")).map((f) => join(tracesFolder, f));
  const dated = await Promise.all(files.map(async (file) => ({ file, at: (await stat(file)).mtimeMs })));
  const newest = dated.sort((a, b) => b.at - a.at)[0];
  if (!newest) throw new Error("There are no traces yet. Run the triage first.");
  return newest.file;
}

if (import.meta.main) {
  const file = process.argv[2] ? resolve(process.argv[2]) : await newestTrace();
  const page = file.replace(/\.json$/, "") + ".html";
  await writeFile(page, toHtml(JSON.parse(await readFile(file, "utf8"))));
  console.log(`Open this file in your browser:\n${page}`);
}
