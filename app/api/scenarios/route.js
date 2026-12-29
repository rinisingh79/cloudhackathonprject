import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getSql, ensureTable } from "@/lib/db";
import { validateScenarioPayload } from "@/lib/validation";

export async function GET() {
  try {
    const sql = getSql();
    await ensureTable(sql);
    const rows = await sql`SELECT id, name, created_at, workload, result FROM scenarios ORDER BY created_at DESC LIMIT 100`;
    return NextResponse.json({scenarios: rows});
  } catch (error) {
    return NextResponse.json({error:error.message || "Database unavailable."},{status:503});
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const check = validateScenarioPayload(body);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
    const { name, workload, result } = check.value;
    const sql = getSql();
    await ensureTable(sql);
    const id = randomUUID();
    const rows = await sql`
      INSERT INTO scenarios (id, name, workload, result)
      VALUES (${id}, ${name}, ${JSON.stringify(workload)}::jsonb, ${JSON.stringify(result)}::jsonb)
      RETURNING id, name, created_at, workload, result
    `;
    return NextResponse.json({scenario:rows[0]}, {status:201});
  } catch (error) {
    return NextResponse.json({error:error.message || "Could not save scenario."},{status:503});
  }
}
