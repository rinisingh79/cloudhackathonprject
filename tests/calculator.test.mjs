import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateEstimate,
  getTraffic,
  recommend,
  simulateElasticity,
} from "../lib/calculator.js";
import { CONFIG, TRAFFIC_TEMPLATES } from "../lib/config.js";

test("getTraffic returns sanitized 24-hour custom traffic array", () => {
  const input = Array.from({ length: 24 }, (_, i) => (i === 0 ? -10 : i === 1 ? "bad" : i));
  const result = getTraffic({ traffic: input });

  assert.equal(result.length, 24);
  assert.equal(result[0], 0);
  assert.equal(result[1], 0);
  assert.equal(result[5], 5);
});

test("getTraffic falls back to named template or College ERP", () => {
  assert.deepEqual(
    getTraffic({ template: "E-commerce" }),
    TRAFFIC_TEMPLATES["E-commerce"]
  );
  assert.deepEqual(
    getTraffic({ template: "Unknown Template" }),
    TRAFFIC_TEMPLATES["College ERP"]
  );
  assert.deepEqual(
    getTraffic({ traffic: [1, 2, 3] }),
    TRAFFIC_TEMPLATES["College ERP"]
  );
});

test("recommend chooses service and deployment models accurately", () => {
  assert.deepEqual(
    recommend({ needsOSControl: true, dataMustStayOnCampus: true }, 100, 100),
    {
      serviceModel: "IaaS",
      serviceReason: "OS-level control is required, so virtual machines provide the needed control.",
      deploymentModel: "Hybrid",
      deploymentReason:
        "Sensitive data stays on campus while scalable application workloads can use public cloud resources.",
    }
  );

  const privatePaas = recommend({ needsOSControl: false, dataMustStayOnCampus: true }, 100, 100);
  assert.equal(privatePaas.serviceModel, "PaaS");
  assert.equal(privatePaas.deploymentModel, "Private");

  const communitySaas = recommend({ needsOSControl: false, dataMustStayOnCampus: false }, 300, 500);
  assert.equal(communitySaas.serviceModel, "SaaS");
  assert.equal(communitySaas.deploymentModel, "Community");

  const publicPaas = recommend({ needsOSControl: false, dataMustStayOnCampus: false }, 80, 100);
  assert.equal(publicPaas.serviceModel, "PaaS");
  assert.equal(publicPaas.deploymentModel, "Public");
});

test("simulateElasticity tracks one-hour scale-up delay and SLA breaches", () => {
  // Small VM capacity * 0.70 targetUtilisation = 70 RPS per instance
  const traffic = Array(24).fill(50);
  traffic[2] = 140; // Spike requires 2 instances; active is still 1 -> SLA breach

  const sim = simulateElasticity(traffic);

  assert.equal(sim.rows.length, 24);
  assert.equal(sim.peakInstances, 2);
  assert.equal(sim.breachCount, 1);
  assert.deepEqual(sim.breachHours, ["02:00"]);
  assert.equal(sim.rows[2].activeInstances, 1);
  assert.equal(sim.rows[3].activeInstances, 2);
  assert.ok(sim.moneySavedPerDay > 0);
  assert.ok(sim.overProvisioningWastePercent > 0);
});

test("calculateEstimate returns all five hosting options and clamps invalid inputs", () => {
  const result = calculateEstimate({
    template: "College ERP",
    users: 0,
    storageGB: -20,
    dataOutGB: "invalid",
    needsOSControl: false,
    dataMustStayOnCampus: false,
  });

  assert.equal(result.inputs.users, 1);
  assert.equal(result.inputs.storageGB, 0);
  assert.equal(result.inputs.dataOutGB, 0);
  assert.equal(result.costs.length, 5);
  assert.deepEqual(
    result.costs.map((c) => c.option),
    ["On-demand IaaS", "Reserved IaaS", "PaaS", "SaaS", "On-premise"]
  );

  const onDemand = result.costs.find((c) => c.option === "On-demand IaaS");
  const reserved = result.costs.find((c) => c.option === "Reserved IaaS");
  assert.equal(
    reserved.compute,
    onDemand.compute * (1 - CONFIG.rates.reservedDiscount)
  );
  assert.equal(result.recommendation.serviceModel, "PaaS");
});
