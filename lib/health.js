/**
 * Pure helper to construct the /api/health JSON payload.
 */

export function buildHealthPayload(env = process.env) {
  return {
    status: "ok",
    app: "CloudWise",
    roll_no: env.STUDENT_ROLL_NO || "ADD_YOUR_ROLL_NUMBER",
    problem: 2,
    commit: env.GIT_COMMIT_SHA || "SET_COMMIT_SHA",
  };
}
