// Loads step 01's AP papers for both companies into the step-06 branch:
//   npm run db:seed:ap
// The company ids are the organization ids scripts/worker-identity.ts makes in
// D1. It runs as the owner role, one transaction per company.
import { readFileSync } from "node:fs";
import { AP_COMPANIES, seedAp, type ApCompany, type ApData } from "../db/seed-ap.ts";
import { withTenantTx } from "./pg-tx.ts";

function readApData(company: ApCompany): ApData {
  const read = (file: string) => JSON.parse(readFileSync(`${import.meta.dirname}/../db/ap-data/${company}/${file}.json`, "utf8"));
  return { suppliers: read("suppliers"), orders: read("purchase-orders"), receipts: read("goods-receipts"), invoices: read("invoices") };
}

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is missing in .dev.vars.");
console.log(`Seeding on host: ${new URL(url).host}`);
for (const company of Object.keys(AP_COMPANIES) as ApCompany[]) {
  const done = await withTenantTx(url, company, (tx) => seedAp(tx, company, readApData(company)));
  console.log(`${company}: ${JSON.stringify(done)}`);
}
