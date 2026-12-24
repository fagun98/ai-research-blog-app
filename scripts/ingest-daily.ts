/**
 * CLI helper for POST /api/ingest/daily
 *
 * Usage:
 *   INGEST_SECRET=... SITE_URL=http://localhost:3000 npx tsx scripts/ingest-daily.ts ./payload.json
 */
import fs from "fs";

async function main() {
  const payloadPath = process.argv[2];
  if (!payloadPath) {
    console.error(
      "Usage: npx tsx scripts/ingest-daily.ts <payload.json>",
    );
    process.exit(1);
  }

  const secret = process.env.INGEST_SECRET;
  if (!secret) {
    console.error("Missing INGEST_SECRET");
    process.exit(1);
  }

  const base =
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000";

  const body = fs.readFileSync(payloadPath, "utf8");

  const res = await fetch(`${base.replace(/\/$/, "")}/api/ingest/daily`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-ingest-secret": secret,
    },
    body,
  });

  const text = await res.text();
  console.log(res.status, text);
  if (!res.ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
