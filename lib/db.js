import { neon } from "@neondatabase/serverless";

export function getSql() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured. Add it to .env.local.");
  return neon(process.env.DATABASE_URL);
}

export async function ensureTable(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      workload JSONB NOT NULL,
      result JSONB NOT NULL
    )
  `;
}
