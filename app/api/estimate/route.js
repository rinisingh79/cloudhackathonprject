import { NextResponse } from "next/server";
import { calculateEstimate } from "@/lib/calculator";
import { validateWorkload } from "@/lib/validation";

export async function POST(request) {
  try {
    const workload = await request.json();
    const check = validateWorkload(workload);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
    const result = calculateEstimate(check.value);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to calculate estimate." },
      { status: 400 }
    );
  }
}
