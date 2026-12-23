import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "CloudWise",
    roll_no: process.env.STUDENT_ROLL_NO || "ADD_YOUR_ROLL_NUMBER",
    problem: 2,
    commit: process.env.GIT_COMMIT_SHA || "SET_COMMIT_SHA"
  });
}
