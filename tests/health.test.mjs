import test from "node:test";
import assert from "node:assert/strict";

import { buildHealthPayload } from "../lib/health.js";

test("buildHealthPayload uses fallback values when env vars are unset", () => {
  assert.deepEqual(buildHealthPayload({}), {
    status: "ok",
    app: "CloudWise",
    roll_no: "ADD_YOUR_ROLL_NUMBER",
    problem: 2,
    commit: "SET_COMMIT_SHA",
  });
});

test("buildHealthPayload reads metadata from provided env object", () => {
  assert.deepEqual(
    buildHealthPayload({ STUDENT_ROLL_NO: "24CSE001", GIT_COMMIT_SHA: "abc1234" }),
    {
      status: "ok",
      app: "CloudWise",
      roll_no: "24CSE001",
      problem: 2,
      commit: "abc1234",
    }
  );
});
