import test from "node:test";
import assert from "node:assert/strict";

import { formatINR, formatPercent, formatRps } from "../lib/format.js";
import {
  calculateSavings,
  findCheapestOption,
  rankCostOptions,
} from "../lib/comparison.js";

test("formatINR formats valid and invalid numbers", () => {
  assert.match(formatINR(1500), /1,500\.00/);
  assert.equal(formatINR("bad"), "₹0.00");
});

test("formatPercent and formatRps handle boundaries", () => {
  assert.equal(formatPercent(33.333, 2), "33.33%");
  assert.equal(formatPercent(NaN), "0%");
  assert.equal(formatRps(142.7), "143 RPS");
  assert.equal(formatRps(-5), "0 RPS");
});

test("findCheapestOption and rankCostOptions sort without mutating input", () => {
  const options = [
    { option: "On-demand IaaS", total: 5000 },
    { option: "Reserved IaaS", total: 3200 },
    { option: "PaaS", total: 4400 },
  ];
  assert.equal(findCheapestOption(options).option, "Reserved IaaS");
  assert.equal(findCheapestOption([]), null);

  const ranked = rankCostOptions(options);
  assert.deepEqual(
    ranked.map((o) => o.option),
    ["Reserved IaaS", "PaaS", "On-demand IaaS"]
  );
  assert.equal(options[0].option, "On-demand IaaS");
});

test("calculateSavings returns absolute and percentage delta", () => {
  assert.deepEqual(calculateSavings(1000, 600), { amount: 400, percent: 40 });
  assert.deepEqual(calculateSavings(0, 100), { amount: 0, percent: 0 });
  assert.deepEqual(calculateSavings(NaN, 100), { amount: 0, percent: 0 });
});
