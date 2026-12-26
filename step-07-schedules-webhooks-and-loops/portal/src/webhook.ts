import { z } from "zod";

// A message from a customer's supplier system: "there is a new invoice". Checked before anything is
// read from it. No Worker imports here, so scripts/send-webhook.ts signs with the same code.
export const MAX_AGE_SECONDS = 5 * 60;
const MAX_CHARACTERS = 10_000;

export const Message = z.strictObject({
  // The sender's own id for this message.
  id: z.string().min(1).max(100),
  // The company the sender says it is about. Never used to pick a company, only compared.
  company: z.string().min(1).max(100),
  invoice: z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,39}$/),
});
export type Message = z.infer<typeof Message>;

const bytes = (text: string) => new TextEncoder().encode(text);
const hex = (data: ArrayBuffer) => [...new Uint8Array(data)].map((b) => b.toString(16).padStart(2, "0")).join("");
const hmacKey = (secret: string) => crypto.subtle.importKey("raw", bytes(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

// Each sender has a signing key of its own, worked out from the portal's one secret. One company's
// supplier system can't sign for another's, and no key has to be stored.
export const senderKey = async (secret: string, senderId: string) => hex(await crypto.subtle.sign("HMAC", await hmacKey(secret), bytes(`webhook-sender:${senderId}`)));
export const sign = async (key: string, timestamp: string, body: string) => hex(await crypto.subtle.sign("HMAC", await hmacKey(key), bytes(`${timestamp}.${body}`)));

export type Checked = { senderId: string; message: Message } | { status: 400 | 401; problem: string };
export async function checkWebhook(headers: Headers, body: string, secret: string, now: number): Promise<Checked> {
  // One answer for every way it can be wrong, so a stranger learns nothing.
  const no: Checked = { status: 401, problem: "The signature is not right, or the message is too old." };
  const [senderId, timestamp, signature] = ["x-stockroom-sender", "x-stockroom-timestamp", "x-stockroom-signature"].map((name) => headers.get(name) ?? "") as [string, string, string];
  if (secret.length < 32 || !/^[\w-]{1,100}$/.test(senderId) || !/^\d{10}$/.test(timestamp) || !/^[0-9a-f]{64}$/.test(signature) || body.length > MAX_CHARACTERS) return no;
  if (Math.abs(now / 1000 - Number(timestamp)) > MAX_AGE_SECONDS) return no;
  const sent = Uint8Array.from(signature.match(/../g)!, (pair) => Number.parseInt(pair, 16));
  // verify() compares in constant time.
  if (!(await crypto.subtle.verify("HMAC", await hmacKey(await senderKey(secret, senderId)), sent, bytes(`${timestamp}.${body}`)))) return no;
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return { status: 400, problem: "That is not JSON." };
  }
  const message = Message.safeParse(json);
  return message.success ? { senderId, message: message.data } : { status: 400, problem: "Send id, company and invoice, and nothing else." };
}
