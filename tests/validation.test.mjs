import test from "node:test";
import assert from "node:assert/strict";

import {
  validateScenarioId,
  validateScenarioPayload,
  validateWorkload,
} from "../lib/validation.js";

test("validateWorkload accepts valid workload objects", () => {
  const valid = validateWorkload({
    template: "College ERP",
    users: 250,
    storageGB: 50,
    dataOutGB: 100,
    traffic: Array(24).fill(10),
  });
  assert.equal(valid.valid, true);
});

test("validateWorkload rejects non-objects and invalid fields", () => {
  assert.equal(validateWorkload(null).valid, false);
  assert.equal(validateWorkload([]).valid, false);
  assert.equal(validateWorkload({ traffic: [1, 2, 3] }).valid, false);
  assert.equal(
    validateWorkload({ traffic: [-1, ...Array(23).fill(5)] }).valid,
    false
  );
  assert.equal(validateWorkload({ storageGB: -5 }).valid, false);
  assert.equal(validateWorkload({ dataOutGB: "abc" }).valid, false);
  assert.equal(validateWorkload({ users: 0 }).valid, false);
});

test("validateScenarioPayload trims name and validates nested fields", () => {
  const ok = validateScenarioPayload({
    name: "  Campus ERP  ",
    workload: { users: 100 },
    result: { costs: [] },
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.value.name, "Campus ERP");

  assert.equal(validateScenarioPayload({ name: "   ", workload: {}, result: {} }).valid, false);
  assert.equal(
    validateScenarioPayload({ name: "a".repeat(101), workload: {}, result: {} }).valid,
    false
  );
  assert.equal(
    validateScenarioPayload({ name: "Bad", workload: { users: -1 }, result: {} }).valid,
    false
  );
  assert.equal(
    validateScenarioPayload({ name: "No result", workload: {}, result: null }).valid,
    false
  );
});

test("validateScenarioId allows UUIDs/slugs and rejects unsafe strings", () => {
  assert.equal(validateScenarioId("550e8400-e29b-41d4-a716-446655440000").valid, true);
  assert.equal(validateScenarioId("").valid, false);
  assert.equal(validateScenarioId("../secret").valid, false);
  assert.equal(validateScenarioId("a".repeat(65)).valid, false);
});
