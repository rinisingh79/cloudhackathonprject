import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getSql, ensureTable } from "@/lib/db";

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
    if (!body.name || !body.workload || !body.result) {
      return NextResponse.json({error:"name, workload and result are required."},{status:400});
    }
    const sql = getSql();
    await ensureTable(sql);
    const id = randomUUID();
    const rows = await sql`
      INSERT INTO scenarios (id, name, workload, result)
      VALUES (${id}, ${String(body.name).slice(0,100)}, ${JSON.stringify(body.workload)}::jsonb, ${JSON.stringify(body.result)}::jsonb)
      RETURNING id, name, created_at, workload, result
    `;
    return NextResponse.json({scenario:rows[0]}, {status:201});
  } catch (error) {
    return NextResponse.json({error:error.message || "Could not save scenario."},{status:503});
  }
}
