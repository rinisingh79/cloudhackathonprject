import { NextResponse } from "next/server";
import { getSql, ensureTable } from "@/lib/db";

export async function GET(_request, {params}) {
  try {
    const {id} = await params;
    const sql = getSql();
    await ensureTable(sql);
    const rows = await sql`SELECT id, name, created_at, workload, result FROM scenarios WHERE id = ${id} LIMIT 1`;
    if (!rows.length) return NextResponse.json({error:"Scenario not found."},{status:404});
    return NextResponse.json({scenario:rows[0]});
  } catch (error) {
    return NextResponse.json({error:error.message || "Database unavailable."},{status:503});
  }
}
