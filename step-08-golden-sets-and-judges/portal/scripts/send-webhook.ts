// Plays a customer's supplier system: signs one "new invoice" message and sends it to the portal.
//   npm run webhook -- --company karachi-foods --invoice INV-KF-1001 [--id msg-1] [--live]
// The same --id twice is what a repeated webhook looks like. No key is printed.
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { senderKey, sign } from "../src/webhook.ts";

const { values } = parseArgs({ options: { company: { type: "string" }, invoice: { type: "string" }, id: { type: "string" }, live: { type: "boolean", default: false } } });
if (!values.company || !values.invoice) throw new Error("Give --company and --invoice.");
const root = join(import.meta.dirname, "..");
const config = readFileSync(join(root, "cloudflare.config.ts"), "utf8");
const url = values.live ? config.match(/portal: "(https:[^"]+)"/)![1]! : config.match(/portal: "(http:[^"]+)"/)![1]!;
const secret = readFileSync(join(root, values.live ? ".dev.vars.production" : ".dev.vars"), "utf8").match(/^WEBHOOK_SIGNING_SECRET=(.+)$/m)![1]!.trim();

const sender = `${values.company}-suppliers`;
const body = JSON.stringify({ id: values.id ?? `msg-${randomUUID()}`, company: values.company, invoice: values.invoice });
const timestamp = String(Math.floor(Date.now() / 1000));
const response = await fetch(`${url}/webhooks/invoice`, {
  method: "POST", body,
  headers: { "content-type": "application/json", "x-stockroom-sender": sender, "x-stockroom-timestamp": timestamp, "x-stockroom-signature": await sign(await senderKey(secret, sender), timestamp, body) },
});
console.log(`Sent ${body}\nThe portal answered ${response.status}: ${await response.text()}`);
