import { NextResponse } from "next/server";
import { getSql, ensureTable } from "@/lib/db";
import { validateScenarioId } from "@/lib/validation";

export async function GET(_request, {params}) {
  try {
    const {id} = await params;
    const check = validateScenarioId(id);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
    const sql = getSql();
    await ensureTable(sql);
    const rows = await sql`SELECT id, name, created_at, workload, result FROM scenarios WHERE id = ${check.value} LIMIT 1`;
    if (!rows.length) return NextResponse.json({error:"Scenario not found."},{status:404});
    return NextResponse.json({scenario:rows[0]});
  } catch (error) {
    return NextResponse.json({error:error.message || "Database unavailable."},{status:503});
  }
}
