import { NextResponse } from "next/server";
import { calculateEstimate } from "@/lib/calculator";

export async function POST(request) {
  try {
    const workload = await request.json();
    if (!workload || typeof workload !== "object") {
      return NextResponse.json({error:"A workload JSON object is required."},{status:400});
    }
    const result = calculateEstimate(workload);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({error:error.message || "Unable to calculate estimate."},{status:400});
  }
}
